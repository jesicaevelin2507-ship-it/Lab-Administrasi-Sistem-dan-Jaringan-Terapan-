const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const {
  User,
  Role,
  TourPackage,
  Schedule,
  Guide,
  Customer,
  Booking,
  CashFlow,
  AppSetting,
  sequelize
} = require('../models');
const { JWT_SECRET, hasPermission } = require('../middleware/auth');

const checkAuth = (context, moduleName, action) => {
  if (!context.user) {
    throw new Error('Unauthenticated: Silakan login terlebih dahulu.');
  }
  if (moduleName && action && !hasPermission(context.user, moduleName, action)) {
    throw new Error(`Forbidden: Anda tidak memiliki izin '${action}' pada modul '${moduleName}'.`);
  }
};

const resolvers = {
  Role: {
    permissions: (role) => {
      if (typeof role.permissions === 'object') {
        return JSON.stringify(role.permissions);
      }
      return role.permissions || '{}';
    }
  },
  Schedule: {
    remaining_quota: (schedule) => {
      return Math.max(0, schedule.quota - schedule.booked_quota);
    },
    package: async (schedule) => {
      return await TourPackage.findByPk(schedule.package_id);
    }
  },
  TourPackage: {
    schedules: async (pkg) => {
      return await Schedule.findAll({
        where: { package_id: pkg.id },
        order: [['schedule_date', 'ASC']]
      });
    }
  },
  Customer: {
    bookings: async (customer) => {
      return await Booking.findAll({
        where: { customer_id: customer.id },
        include: [
          { model: TourPackage, as: 'package' },
          { model: Schedule, as: 'schedule' },
          { model: Guide, as: 'guide' }
        ],
        order: [['booking_date', 'DESC']]
      });
    }
  },
  Booking: {
    customer: async (booking) => await Customer.findByPk(booking.customer_id),
    package: async (booking) => await TourPackage.findByPk(booking.package_id),
    schedule: async (booking) => await Schedule.findByPk(booking.schedule_id),
    guide: async (booking) => booking.guide_id ? await Guide.findByPk(booking.guide_id) : null,
    cash_flows: async (booking) => await CashFlow.findAll({ where: { booking_id: booking.id } })
  },
  CashFlow: {
    booking: async (cashFlow) => cashFlow.booking_id ? await Booking.findByPk(cashFlow.booking_id) : null,
    creator: async (cashFlow) => cashFlow.created_by ? await User.findByPk(cashFlow.created_by) : null
  },

  Query: {
    me: async (_, __, context) => {
      if (!context.user) return null;
      return await User.findByPk(context.user.id, {
        include: [{ model: Role, as: 'role' }]
      });
    },

    roles: async (_, __, context) => {
      checkAuth(context, 'users_roles', 'view');
      return await Role.findAll({ order: [['id', 'ASC']] });
    },

    role: async (_, { id }, context) => {
      checkAuth(context, 'users_roles', 'view');
      return await Role.findByPk(id);
    },

    users: async (_, __, context) => {
      checkAuth(context, 'users_roles', 'view');
      return await User.findAll({
        include: [{ model: Role, as: 'role' }],
        order: [['id', 'ASC']]
      });
    },

    user: async (_, { id }, context) => {
      checkAuth(context, 'users_roles', 'view');
      return await User.findByPk(id, {
        include: [{ model: Role, as: 'role' }]
      });
    },

    tourPackages: async (_, { isPublishedOnly }) => {
      const where = {};
      if (isPublishedOnly) {
        where.is_published = true;
      }
      return await TourPackage.findAll({
        where,
        order: [['id', 'DESC']]
      });
    },

    tourPackage: async (_, { id }) => {
      return await TourPackage.findByPk(id, {
        include: [{ model: Schedule, as: 'schedules' }]
      });
    },

    schedules: async (_, { status, packageId }) => {
      const where = {};
      if (status) where.status = status;
      if (packageId) where.package_id = packageId;
      return await Schedule.findAll({
        where,
        include: [{ model: TourPackage, as: 'package' }],
        order: [['schedule_date', 'ASC']]
      });
    },

    readySchedules: async () => {
      return await Schedule.findAll({
        where: {
          status: 'READY'
        },
        include: [{ model: TourPackage, as: 'package' }],
        order: [['schedule_date', 'ASC']]
      });
    },

    guides: async (_, { status }) => {
      const where = {};
      if (status) where.status = status;
      return await Guide.findAll({
        where,
        order: [['guide_name', 'ASC']]
      });
    },

    customers: async (_, __, context) => {
      checkAuth(context, 'customers', 'view');
      return await Customer.findAll({
        order: [['id', 'DESC']]
      });
    },

    customer: async (_, { id }, context) => {
      checkAuth(context, 'customers', 'view');
      return await Customer.findByPk(id);
    },

    bookings: async (_, { search, startDate, endDate, status, paymentStatus }, context) => {
      checkAuth(context, 'bookings', 'view');
      const where = {};
      const customerWhere = {};

      if (status) where.booking_status = status;
      if (paymentStatus) where.payment_status = paymentStatus;

      if (startDate && endDate) {
        where.booking_date = {
          [Op.between]: [new Date(`${startDate} 00:00:00`), new Date(`${endDate} 23:59:59`)]
        };
      } else if (startDate) {
        where.booking_date = { [Op.gte]: new Date(`${startDate} 00:00:00`) };
      } else if (endDate) {
        where.booking_date = { [Op.lte]: new Date(`${endDate} 23:59:59`) };
      }

      if (search && search.trim() !== '') {
        const term = `%${search.trim()}%`;
        where[Op.or] = [
          { booking_code: { [Op.like]: term } },
          { '$customer.customer_name$': { [Op.like]: term } },
          { '$package.package_name$': { [Op.like]: term } }
        ];
      }

      return await Booking.findAll({
        where,
        include: [
          { model: Customer, as: 'customer', where: Object.keys(customerWhere).length ? customerWhere : undefined },
          { model: TourPackage, as: 'package' },
          { model: Schedule, as: 'schedule' },
          { model: Guide, as: 'guide' }
        ],
        order: [['id', 'DESC']]
      });
    },

    booking: async (_, { id }, context) => {
      checkAuth(context, 'bookings', 'view');
      return await Booking.findByPk(id, {
        include: [
          { model: Customer, as: 'customer' },
          { model: TourPackage, as: 'package' },
          { model: Schedule, as: 'schedule' },
          { model: Guide, as: 'guide' }
        ]
      });
    },

    bookingByCode: async (_, { code }) => {
      return await Booking.findOne({
        where: { booking_code: code },
        include: [
          { model: Customer, as: 'customer' },
          { model: TourPackage, as: 'package' },
          { model: Schedule, as: 'schedule' },
          { model: Guide, as: 'guide' }
        ]
      });
    },

    cashFlows: async (_, { startDate, endDate, search }, context) => {
      checkAuth(context, 'cash_flows', 'view');
      const where = {};

      if (startDate && endDate) {
        where.transaction_date = {
          [Op.between]: [new Date(`${startDate} 00:00:00`), new Date(`${endDate} 23:59:59`)]
        };
      } else if (startDate) {
        where.transaction_date = { [Op.gte]: new Date(`${startDate} 00:00:00`) };
      } else if (endDate) {
        where.transaction_date = { [Op.lte]: new Date(`${endDate} 23:59:59`) };
      }

      if (search && search.trim() !== '') {
        where.description = { [Op.like]: `%${search.trim()}%` };
      }

      return await CashFlow.findAll({
        where,
        include: [
          { model: Booking, as: 'booking' },
          { model: User, as: 'creator' }
        ],
        order: [['transaction_date', 'DESC'], ['id', 'DESC']]
      });
    },

    cashFlowSummary: async (_, { startDate, endDate }, context) => {
      checkAuth(context, 'cash_flows', 'view');
      const where = {};
      if (startDate && endDate) {
        where.transaction_date = {
          [Op.between]: [new Date(`${startDate} 00:00:00`), new Date(`${endDate} 23:59:59`)]
        };
      }

      const flows = await CashFlow.findAll({ where });
      let totalMasuk = 0;
      let totalKeluar = 0;

      flows.forEach((f) => {
        const val = parseFloat(f.amount) || 0;
        if (f.type === 'MASUK') totalMasuk += val;
        else if (f.type === 'KELUAR') totalKeluar += val;
      });

      return {
        totalMasuk,
        totalKeluar,
        saldoBersih: totalMasuk - totalKeluar,
        count: flows.length
      };
    },

    dashboardStats: async (_, { startDate, endDate }, context) => {
      checkAuth(context, 'bookings', 'view');
      const bookingWhere = {};
      const cashWhere = {};

      if (startDate && endDate) {
        bookingWhere.booking_date = {
          [Op.between]: [new Date(`${startDate} 00:00:00`), new Date(`${endDate} 23:59:59`)]
        };
        cashWhere.transaction_date = {
          [Op.between]: [new Date(`${startDate} 00:00:00`), new Date(`${endDate} 23:59:59`)]
        };
      }

      const [bookings, cashFlows, readyCount, customerCount] = await Promise.all([
        Booking.findAll({ where: bookingWhere }),
        CashFlow.findAll({ where: cashWhere }),
        Schedule.count({ where: { status: 'READY' } }),
        Customer.count()
      ]);

      let totalRevenue = 0;
      bookings.forEach((b) => {
        if (b.booking_status !== 'DIBATALKAN') {
          totalRevenue += parseFloat(b.total_cost) || 0;
        }
      });

      let totalIncome = 0;
      let totalExpense = 0;
      cashFlows.forEach((c) => {
        const val = parseFloat(c.amount) || 0;
        if (c.type === 'MASUK') totalIncome += val;
        else totalExpense += val;
      });

      const recentBookings = await Booking.findAll({
        limit: 5,
        order: [['id', 'DESC']],
        include: [
          { model: Customer, as: 'customer' },
          { model: TourPackage, as: 'package' },
          { model: Schedule, as: 'schedule' }
        ]
      });

      const upcomingSchedules = await Schedule.findAll({
        where: { status: 'READY' },
        limit: 5,
        order: [['schedule_date', 'ASC']],
        include: [{ model: TourPackage, as: 'package' }]
      });

      return {
        totalBookings: bookings.length,
        totalRevenue,
        totalIncome,
        totalExpense,
        saldoBersih: totalIncome - totalExpense,
        totalReadySchedules: readyCount,
        totalCustomers: customerCount,
        recentBookings,
        upcomingSchedules
      };
    },

    appSetting: async () => {
      let setting = await AppSetting.findOne();
      if (!setting) {
        setting = await AppSetting.create({
          company_name: 'Daloka Travel Agent',
          whatsapp_number: '6281234567890',
          company_address: 'Jl. Pariwisata Nusantara No. 10, Indonesia',
          company_email: 'admin@dalokatravel.id',
          invoice_footer: 'Terima kasih telah mempercayakan perjalanan Anda bersama Daloka Travel Agent.'
        });
      }
      return setting;
    }
  },

  Mutation: {
    login: async (_, { username, password }) => {
      const user = await User.findOne({
        where: { username },
        include: [{ model: Role, as: 'role' }]
      });

      if (!user) {
        throw new Error('Username atau password salah.');
      }

      if (!user.is_active) {
        throw new Error('Akun Anda dinonaktifkan. Silakan hubungi Master Admin.');
      }

      const isValid = await user.comparePassword(password);
      if (!isValid) {
        throw new Error('Username atau password salah.');
      }

      const token = jwt.sign(
        { id: user.id, username: user.username, role_id: user.role_id },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return {
        token,
        user
      };
    },

    createPackage: async (_, args, context) => {
      checkAuth(context, 'packages', 'add');
      return await TourPackage.create(args);
    },

    updatePackage: async (_, { id, ...args }, context) => {
      checkAuth(context, 'packages', 'edit');
      const pkg = await TourPackage.findByPk(id);
      if (!pkg) throw new Error('Paket wisata tidak ditemukan.');
      await pkg.update(args);
      return pkg;
    },

    deletePackage: async (_, { id }, context) => {
      checkAuth(context, 'packages', 'delete');
      const pkg = await TourPackage.findByPk(id);
      if (!pkg) throw new Error('Paket wisata tidak ditemukan.');
      await pkg.destroy();
      return true;
    },

    createSchedule: async (_, args, context) => {
      checkAuth(context, 'schedules', 'add');
      return await Schedule.create(args);
    },

    updateSchedule: async (_, { id, ...args }, context) => {
      checkAuth(context, 'schedules', 'edit');
      const schedule = await Schedule.findByPk(id);
      if (!schedule) throw new Error('Jadwal tidak ditemukan.');
      await schedule.update(args);
      // Auto toggle status if booked >= quota
      if (schedule.booked_quota >= schedule.quota) {
        await schedule.update({ status: 'FULL' });
      }
      return schedule;
    },

    deleteSchedule: async (_, { id }, context) => {
      checkAuth(context, 'schedules', 'delete');
      const schedule = await Schedule.findByPk(id);
      if (!schedule) throw new Error('Jadwal tidak ditemukan.');
      await schedule.destroy();
      return true;
    },

    createGuide: async (_, args, context) => {
      checkAuth(context, 'guides', 'add');
      return await Guide.create(args);
    },

    updateGuide: async (_, { id, ...args }, context) => {
      checkAuth(context, 'guides', 'edit');
      const guide = await Guide.findByPk(id);
      if (!guide) throw new Error('Tour guide tidak ditemukan.');
      await guide.update(args);
      return guide;
    },

    deleteGuide: async (_, { id }, context) => {
      checkAuth(context, 'guides', 'delete');
      const guide = await Guide.findByPk(id);
      if (!guide) throw new Error('Tour guide tidak ditemukan.');
      await guide.destroy();
      return true;
    },

    createCustomer: async (_, args, context) => {
      checkAuth(context, 'customers', 'add');
      return await Customer.create(args);
    },

    updateCustomer: async (_, { id, ...args }, context) => {
      checkAuth(context, 'customers', 'edit');
      const customer = await Customer.findByPk(id);
      if (!customer) throw new Error('Customer tidak ditemukan.');
      await customer.update(args);
      return customer;
    },

    deleteCustomer: async (_, { id }, context) => {
      checkAuth(context, 'customers', 'delete');
      const customer = await Customer.findByPk(id);
      if (!customer) throw new Error('Customer tidak ditemukan.');
      await customer.destroy();
      return true;
    },

    createBooking: async (_, { input }, context) => {
      checkAuth(context, 'bookings', 'add');

      const t = await sequelize.transaction();
      try {
        // Customer resolution
        let customer;
        if (input.customer_id) {
          customer = await Customer.findByPk(input.customer_id, { transaction: t });
        }
        if (!customer) {
          customer = await Customer.findOne({
            where: { whatsapp_number: input.whatsapp_number },
            transaction: t
          });
          if (!customer) {
            customer = await Customer.create({
              customer_name: input.customer_name,
              whatsapp_number: input.whatsapp_number
            }, { transaction: t });
          }
        }

        const pkg = await TourPackage.findByPk(input.package_id, { transaction: t });
        if (!pkg) throw new Error('Paket wisata tidak valid.');

        const schedule = await Schedule.findByPk(input.schedule_id, { transaction: t });
        if (!schedule) throw new Error('Jadwal keberangkatan tidak valid.');

        const availableSlot = schedule.quota - schedule.booked_quota;
        if (input.participant_count > availableSlot) {
          throw new Error(`Sisa kuota jadwal hanya ${availableSlot} kursi.`);
        }

        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        const bookingCode = `DLK-${dateStr}-${randomNum}`;

        const baseCost = (parseFloat(pkg.price) || 0) * (parseInt(input.participant_count) || 1);
        const addCost = parseFloat(input.additional_cost) || 0;
        const totalCost = baseCost + addCost;
        const dpAmount = parseFloat(input.dp_amount) || 0;
        const remainingBalance = Math.max(0, totalCost - dpAmount);

        let paymentStatus = input.payment_status || 'BELUM_BAYAR';
        if (dpAmount >= totalCost && totalCost > 0) {
          paymentStatus = 'LUNAS';
        } else if (dpAmount > 0) {
          paymentStatus = 'DP';
        }

        const booking = await Booking.create({
          booking_code: bookingCode,
          booking_date: new Date(),
          participant_count: input.participant_count,
          total_cost: totalCost,
          dp_amount: dpAmount,
          additional_cost: addCost,
          additional_cost_note: input.additional_cost_note || null,
          remaining_balance: remainingBalance,
          payment_method: input.payment_method || 'Transfer Bank',
          payment_status: paymentStatus,
          booking_status: input.booking_status || 'CONFIRMED',
          customer_id: customer.id,
          package_id: pkg.id,
          schedule_id: schedule.id,
          guide_id: input.guide_id || null
        }, { transaction: t });

        // Update schedule booked quota
        const newBooked = schedule.booked_quota + input.participant_count;
        const newStatus = newBooked >= schedule.quota ? 'FULL' : 'READY';
        await schedule.update({
          booked_quota: newBooked,
          status: newStatus
        }, { transaction: t });

        // Auto record cash flow if DP or payment received
        if (dpAmount > 0) {
          await CashFlow.create({
            type: 'MASUK',
            amount: dpAmount,
            description: `Pembayaran ${paymentStatus} Booking ${bookingCode} - ${customer.customer_name} (${pkg.package_name}) via ${input.payment_method}`,
            transaction_date: new Date(),
            booking_id: booking.id,
            created_by: context.user ? context.user.id : null
          }, { transaction: t });
        }

        await t.commit();

        return await Booking.findByPk(booking.id, {
          include: [
            { model: Customer, as: 'customer' },
            { model: TourPackage, as: 'package' },
            { model: Schedule, as: 'schedule' },
            { model: Guide, as: 'guide' }
          ]
        });
      } catch (err) {
        await t.rollback();
        throw err;
      }
    },

    updateBooking: async (_, { id, ...args }, context) => {
      checkAuth(context, 'bookings', 'edit');
      const booking = await Booking.findByPk(id, {
        include: [{ model: TourPackage, as: 'package' }, { model: Schedule, as: 'schedule' }]
      });
      if (!booking) throw new Error('Booking tidak ditemukan.');

      const previousStatus = booking.booking_status;
      const previousPaymentStatus = booking.payment_status;

      let totalCost = parseFloat(booking.total_cost);
      let dpAmount = args.dp_amount !== undefined ? parseFloat(args.dp_amount) : parseFloat(booking.dp_amount);
      let addCost = args.additional_cost !== undefined ? parseFloat(args.additional_cost) : parseFloat(booking.additional_cost);

      if (args.participant_count !== undefined) {
        const pkgPrice = parseFloat(booking.package.price);
        totalCost = (pkgPrice * args.participant_count) + addCost;
      } else if (args.additional_cost !== undefined) {
        const pkgPrice = parseFloat(booking.package.price);
        totalCost = (pkgPrice * booking.participant_count) + addCost;
      }

      const remainingBalance = Math.max(0, totalCost - dpAmount);

      let paymentStatus = args.payment_status || booking.payment_status;
      if (args.payment_status === undefined) {
        if (dpAmount >= totalCost && totalCost > 0) {
          paymentStatus = 'LUNAS';
        } else if (dpAmount > 0) {
          paymentStatus = 'DP';
        } else {
          paymentStatus = 'BELUM_BAYAR';
        }
      }

      await booking.update({
        ...args,
        total_cost: totalCost,
        dp_amount: dpAmount,
        additional_cost: addCost,
        remaining_balance: remainingBalance,
        payment_status: paymentStatus
      });

      // Handle schedule quota if cancelled or restored
      if (args.booking_status && args.booking_status !== previousStatus) {
        const schedule = await Schedule.findByPk(booking.schedule_id);
        if (schedule) {
          if (args.booking_status === 'DIBATALKAN' && previousStatus !== 'DIBATALKAN') {
            const newBooked = Math.max(0, schedule.booked_quota - booking.participant_count);
            await schedule.update({
              booked_quota: newBooked,
              status: newBooked >= schedule.quota ? 'FULL' : 'READY'
            });
          } else if (previousStatus === 'DIBATALKAN' && args.booking_status !== 'DIBATALKAN') {
            const newBooked = schedule.booked_quota + booking.participant_count;
            await schedule.update({
              booked_quota: newBooked,
              status: newBooked >= schedule.quota ? 'FULL' : 'READY'
            });
          }
        }
      }

      // If newly marked LUNAS, record remaining settlement in CashFlow
      if (paymentStatus === 'LUNAS' && previousPaymentStatus !== 'LUNAS') {
        const settlementAmount = totalCost - dpAmount;
        if (settlementAmount > 0) {
          await CashFlow.create({
            type: 'MASUK',
            amount: settlementAmount,
            description: `Pelunasan Sisa Booking ${booking.booking_code} via ${booking.payment_method}`,
            transaction_date: new Date(),
            booking_id: booking.id,
            created_by: context.user ? context.user.id : null
          });
        }
      }

      return await Booking.findByPk(id, {
        include: [
          { model: Customer, as: 'customer' },
          { model: TourPackage, as: 'package' },
          { model: Schedule, as: 'schedule' },
          { model: Guide, as: 'guide' }
        ]
      });
    },

    addAdditionalCost: async (_, { id, additional_cost, additional_cost_note }, context) => {
      checkAuth(context, 'bookings', 'edit');
      const booking = await Booking.findByPk(id, {
        include: [{ model: TourPackage, as: 'package' }]
      });
      if (!booking) throw new Error('Booking tidak ditemukan.');

      const pkgPrice = parseFloat(booking.package.price) || 0;
      const baseCost = pkgPrice * booking.participant_count;
      const totalCost = baseCost + parseFloat(additional_cost);
      const remainingBalance = Math.max(0, totalCost - parseFloat(booking.dp_amount));

      let paymentStatus = booking.payment_status;
      if (remainingBalance > 0 && paymentStatus === 'LUNAS') {
        paymentStatus = 'DP';
      }

      await booking.update({
        additional_cost,
        additional_cost_note,
        total_cost: totalCost,
        remaining_balance: remainingBalance,
        payment_status: paymentStatus
      });

      return await Booking.findByPk(id, {
        include: [
          { model: Customer, as: 'customer' },
          { model: TourPackage, as: 'package' },
          { model: Schedule, as: 'schedule' },
          { model: Guide, as: 'guide' }
        ]
      });
    },

    deleteBooking: async (_, { id }, context) => {
      checkAuth(context, 'bookings', 'delete');
      const booking = await Booking.findByPk(id);
      if (!booking) throw new Error('Booking tidak ditemukan.');

      // Return quota if not cancelled
      if (booking.booking_status !== 'DIBATALKAN') {
        const schedule = await Schedule.findByPk(booking.schedule_id);
        if (schedule) {
          const newBooked = Math.max(0, schedule.booked_quota - booking.participant_count);
          await schedule.update({
            booked_quota: newBooked,
            status: newBooked >= schedule.quota ? 'FULL' : 'READY'
          });
        }
      }

      await booking.destroy();
      return true;
    },

    createCashFlow: async (_, args, context) => {
      checkAuth(context, 'cash_flows', 'add');
      return await CashFlow.create({
        ...args,
        transaction_date: args.transaction_date ? new Date(args.transaction_date) : new Date(),
        created_by: context.user ? context.user.id : null
      });
    },

    deleteCashFlow: async (_, { id }, context) => {
      checkAuth(context, 'cash_flows', 'delete');
      const cashFlow = await CashFlow.findByPk(id);
      if (!cashFlow) throw new Error('Catatan keuangan tidak ditemukan.');
      await cashFlow.destroy();
      return true;
    },

    createRole: async (_, { name, description, permissions }, context) => {
      checkAuth(context, 'users_roles', 'add');
      const parsed = typeof permissions === 'string' ? JSON.parse(permissions) : permissions;
      return await Role.create({
        name,
        description,
        permissions: parsed
      });
    },

    updateRole: async (_, { id, name, description, permissions }, context) => {
      checkAuth(context, 'users_roles', 'edit');
      const role = await Role.findByPk(id);
      if (!role) throw new Error('Peran tidak ditemukan.');

      const updateData = {};
      if (name) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      if (permissions) {
        updateData.permissions = typeof permissions === 'string' ? JSON.parse(permissions) : permissions;
      }

      await role.update(updateData);
      return role;
    },

    deleteRole: async (_, { id }, context) => {
      checkAuth(context, 'users_roles', 'delete');
      const role = await Role.findByPk(id);
      if (!role) throw new Error('Peran tidak ditemukan.');

      const count = await User.count({ where: { role_id: id } });
      if (count > 0) {
        throw new Error(`Tidak dapat menghapus peran: Masih terdapat ${count} pengguna yang menggunakan peran ini.`);
      }

      await role.destroy();
      return true;
    },

    createUser: async (_, { name, username, password, role_id, is_active }, context) => {
      checkAuth(context, 'users_roles', 'add');
      const existing = await User.findOne({ where: { username } });
      if (existing) throw new Error('Username sudah digunakan.');

      return await User.create({
        name,
        username,
        password,
        role_id,
        is_active: is_active !== undefined ? is_active : true
      });
    },

    updateUser: async (_, { id, ...args }, context) => {
      checkAuth(context, 'users_roles', 'edit');
      const user = await User.findByPk(id);
      if (!user) throw new Error('Pengguna tidak ditemukan.');

      if (args.username && args.username !== user.username) {
        const existing = await User.findOne({ where: { username: args.username } });
        if (existing) throw new Error('Username sudah digunakan.');
      }

      const updateData = { ...args };
      if (!updateData.password) {
        delete updateData.password;
      }

      await user.update(updateData);
      return await User.findByPk(id, {
        include: [{ model: Role, as: 'role' }]
      });
    },

    deleteUser: async (_, { id }, context) => {
      checkAuth(context, 'users_roles', 'delete');
      const user = await User.findByPk(id);
      if (!user) throw new Error('Pengguna tidak ditemukan.');
      await user.destroy();
      return true;
    },

    updateAppSetting: async (_, args, context) => {
      checkAuth(context, 'packages', 'edit'); // Admin with package edit or master admin
      let setting = await AppSetting.findOne();
      if (!setting) {
        setting = await AppSetting.create(args);
      } else {
        await setting.update(args);
      }
      return setting;
    }
  }
};

module.exports = resolvers;

