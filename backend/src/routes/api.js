const express = require('express');
const router = express.Router();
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
const { authenticateToken, checkPermission, JWT_SECRET } = require('../middleware/auth');

// ========================
// PUBLIC API (NO LOGIN)
// ========================

// GET Public Settings
router.get('/public/settings', async (req, res) => {
  try {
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
    res.json({ success: true, data: setting });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET Published Tour Packages for Public Catalog
router.get('/public/packages', async (req, res) => {
  try {
    const packages = await TourPackage.findAll({
      where: { is_published: true },
      include: [
        {
          model: Schedule,
          as: 'schedules',
          where: { status: 'READY' },
          required: false
        }
      ],
      order: [['id', 'DESC']]
    });
    res.json({ success: true, data: packages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET All Ready Departure Schedules across all packages
router.get('/public/ready-schedules', async (req, res) => {
  try {
    const schedules = await Schedule.findAll({
      where: { status: 'READY' },
      include: [
        {
          model: TourPackage,
          as: 'package',
          where: { is_published: true }
        }
      ],
      order: [['schedule_date', 'ASC'], ['start_time', 'ASC']]
    });

    const formatted = schedules.map(s => ({
      ...s.toJSON(),
      remaining_quota: Math.max(0, s.quota - s.booked_quota)
    }));

    res.json({ success: true, data: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Public lookup booking invoice by code
router.get('/public/bookings/:code', async (req, res) => {
  try {
    const booking = await Booking.findOne({
      where: { booking_code: req.params.code },
      include: [
        { model: Customer, as: 'customer' },
        { model: TourPackage, as: 'package' },
        { model: Schedule, as: 'schedule' },
        { model: Guide, as: 'guide' }
      ]
    });
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking tidak ditemukan.' });
    }
    res.json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ========================
// AUTHENTICATION (HIDDEN LOGIN)
// ========================

router.post('/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username dan password wajib diisi.' });
    }

    const user = await User.findOne({
      where: { username },
      include: [{ model: Role, as: 'role' }]
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Username atau password tidak sesuai.' });
    }

    if (!user.is_active) {
      return res.status(403).json({ success: false, message: 'Akun Anda dinonaktifkan oleh administrator.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Username atau password tidak sesuai.' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role_id: user.role_id },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          username: user.username,
          role_id: user.role_id,
          is_active: user.is_active,
          role: user.role
        }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/auth/me', authenticateToken, (req, res) => {
  res.json({
    success: true,
    data: req.user
  });
});

// ========================
// DASHBOARD & STATS
// ========================

router.get('/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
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

    const [bookings, cashFlows, readyCount, customerCount, recentBookings, upcomingSchedules] = await Promise.all([
      Booking.findAll({ where: bookingWhere }),
      CashFlow.findAll({ where: cashWhere }),
      Schedule.count({ where: { status: 'READY' } }),
      Customer.count(),
      Booking.findAll({
        limit: 5,
        order: [['id', 'DESC']],
        include: [
          { model: Customer, as: 'customer' },
          { model: TourPackage, as: 'package' },
          { model: Schedule, as: 'schedule' }
        ]
      }),
      Schedule.findAll({
        where: { status: 'READY' },
        limit: 5,
        order: [['schedule_date', 'ASC']],
        include: [{ model: TourPackage, as: 'package' }]
      })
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

    res.json({
      success: true,
      data: {
        totalBookings: bookings.length,
        totalRevenue,
        totalIncome,
        totalExpense,
        saldoBersih: totalIncome - totalExpense,
        totalReadySchedules: readyCount,
        totalCustomers: customerCount,
        recentBookings,
        upcomingSchedules
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ========================
// PACKAGES (REST)
// ========================

router.get('/packages', authenticateToken, checkPermission('packages', 'view'), async (req, res) => {
  try {
    const packages = await TourPackage.findAll({
      include: [{ model: Schedule, as: 'schedules' }],
      order: [['id', 'DESC']]
    });
    res.json({ success: true, data: packages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/packages', authenticateToken, checkPermission('packages', 'add'), async (req, res) => {
  try {
    const pkg = await TourPackage.create(req.body);
    res.status(201).json({ success: true, data: pkg });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/packages/:id', authenticateToken, checkPermission('packages', 'edit'), async (req, res) => {
  try {
    const pkg = await TourPackage.findByPk(req.params.id);
    if (!pkg) return res.status(404).json({ success: false, message: 'Paket tidak ditemukan.' });
    await pkg.update(req.body);
    res.json({ success: true, data: pkg });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/packages/:id', authenticateToken, checkPermission('packages', 'delete'), async (req, res) => {
  try {
    const pkg = await TourPackage.findByPk(req.params.id);
    if (!pkg) return res.status(404).json({ success: false, message: 'Paket tidak ditemukan.' });
    await pkg.destroy();
    res.json({ success: true, message: 'Paket berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ========================
// SCHEDULES (REST)
// ========================

router.get('/schedules', authenticateToken, checkPermission('schedules', 'view'), async (req, res) => {
  try {
    const { packageId, status } = req.query;
    const where = {};
    if (packageId) where.package_id = packageId;
    if (status) where.status = status;

    const schedules = await Schedule.findAll({
      where,
      include: [{ model: TourPackage, as: 'package' }],
      order: [['schedule_date', 'ASC']]
    });
    res.json({ success: true, data: schedules });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/schedules', authenticateToken, checkPermission('schedules', 'add'), async (req, res) => {
  try {
    const schedule = await Schedule.create(req.body);
    const result = await Schedule.findByPk(schedule.id, {
      include: [{ model: TourPackage, as: 'package' }]
    });
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/schedules/:id', authenticateToken, checkPermission('schedules', 'edit'), async (req, res) => {
  try {
    const schedule = await Schedule.findByPk(req.params.id);
    if (!schedule) return res.status(404).json({ success: false, message: 'Jadwal tidak ditemukan.' });
    await schedule.update(req.body);
    if (schedule.booked_quota >= schedule.quota) {
      await schedule.update({ status: 'FULL' });
    }
    const result = await Schedule.findByPk(schedule.id, {
      include: [{ model: TourPackage, as: 'package' }]
    });
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/schedules/:id', authenticateToken, checkPermission('schedules', 'delete'), async (req, res) => {
  try {
    const schedule = await Schedule.findByPk(req.params.id);
    if (!schedule) return res.status(404).json({ success: false, message: 'Jadwal tidak ditemukan.' });
    await schedule.destroy();
    res.json({ success: true, message: 'Jadwal berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ========================
// GUIDES (REST)
// ========================

router.get('/guides', authenticateToken, checkPermission('guides', 'view'), async (req, res) => {
  try {
    const guides = await Guide.findAll({ order: [['guide_name', 'ASC']] });
    res.json({ success: true, data: guides });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/guides', authenticateToken, checkPermission('guides', 'add'), async (req, res) => {
  try {
    const guide = await Guide.create(req.body);
    res.status(201).json({ success: true, data: guide });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/guides/:id', authenticateToken, checkPermission('guides', 'edit'), async (req, res) => {
  try {
    const guide = await Guide.findByPk(req.params.id);
    if (!guide) return res.status(404).json({ success: false, message: 'Guide tidak ditemukan.' });
    await guide.update(req.body);
    res.json({ success: true, data: guide });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/guides/:id', authenticateToken, checkPermission('guides', 'delete'), async (req, res) => {
  try {
    const guide = await Guide.findByPk(req.params.id);
    if (!guide) return res.status(404).json({ success: false, message: 'Guide tidak ditemukan.' });
    await guide.destroy();
    res.json({ success: true, message: 'Guide berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ========================
// CUSTOMERS (REST)
// ========================

router.get('/customers', authenticateToken, checkPermission('customers', 'view'), async (req, res) => {
  try {
    const customers = await Customer.findAll({
      include: [
        {
          model: Booking,
          as: 'bookings',
          include: [{ model: TourPackage, as: 'package' }]
        }
      ],
      order: [['id', 'DESC']]
    });
    res.json({ success: true, data: customers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ========================
// BOOKINGS (REST)
// ========================

router.get('/bookings', authenticateToken, checkPermission('bookings', 'view'), async (req, res) => {
  try {
    const { search, startDate, endDate, status, paymentStatus } = req.query;
    const where = {};

    if (status) where.booking_status = status;
    if (paymentStatus) where.payment_status = paymentStatus;

    if (startDate && endDate) {
      where.booking_date = {
        [Op.between]: [new Date(`${startDate} 00:00:00`), new Date(`${endDate} 23:59:59`)]
      };
    }

    if (search && search.trim() !== '') {
      const term = `%${search.trim()}%`;
      where[Op.or] = [
        { booking_code: { [Op.like]: term } },
        { '$customer.customer_name$': { [Op.like]: term } },
        { '$package.package_name$': { [Op.like]: term } }
      ];
    }

    const bookings = await Booking.findAll({
      where,
      include: [
        { model: Customer, as: 'customer' },
        { model: TourPackage, as: 'package' },
        { model: Schedule, as: 'schedule' },
        { model: Guide, as: 'guide' }
      ],
      order: [['id', 'DESC']]
    });
    res.json({ success: true, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/bookings', authenticateToken, checkPermission('bookings', 'add'), async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const {
      customer_id,
      customer_name,
      whatsapp_number,
      package_id,
      schedule_id,
      guide_id,
      participant_count,
      dp_amount,
      payment_method,
      booking_status,
      additional_cost,
      additional_cost_note
    } = req.body;

    let customer;
    if (customer_id) {
      customer = await Customer.findByPk(customer_id, { transaction: t });
    }
    if (!customer) {
      customer = await Customer.findOne({ where: { whatsapp_number }, transaction: t });
      if (!customer) {
        customer = await Customer.create({ customer_name, whatsapp_number }, { transaction: t });
      }
    }

    const pkg = await TourPackage.findByPk(package_id, { transaction: t });
    if (!pkg) throw new Error('Paket tidak ditemukan.');

    const schedule = await Schedule.findByPk(schedule_id, { transaction: t });
    if (!schedule) throw new Error('Jadwal tidak ditemukan.');

    const availableSlot = schedule.quota - schedule.booked_quota;
    if (participant_count > availableSlot) {
      throw new Error(`Sisa kuota hanya ${availableSlot} kursi.`);
    }

    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const bookingCode = `DLK-${dateStr}-${randomNum}`;

    const baseCost = (parseFloat(pkg.price) || 0) * (parseInt(participant_count) || 1);
    const addCost = parseFloat(additional_cost) || 0;
    const totalCost = baseCost + addCost;
    const dp = parseFloat(dp_amount) || 0;
    const remaining = Math.max(0, totalCost - dp);

    let paymentStatus = 'BELUM_BAYAR';
    if (dp >= totalCost && totalCost > 0) {
      paymentStatus = 'LUNAS';
    } else if (dp > 0) {
      paymentStatus = 'DP';
    }

    const booking = await Booking.create({
      booking_code: bookingCode,
      booking_date: new Date(),
      participant_count: participant_count || 1,
      total_cost: totalCost,
      dp_amount: dp,
      additional_cost: addCost,
      additional_cost_note: additional_cost_note || null,
      remaining_balance: remaining,
      payment_method: payment_method || 'Transfer Bank',
      payment_status: paymentStatus,
      booking_status: booking_status || 'CONFIRMED',
      customer_id: customer.id,
      package_id: pkg.id,
      schedule_id: schedule.id,
      guide_id: guide_id || null
    }, { transaction: t });

    // Update schedule booked quota
    const newBooked = schedule.booked_quota + parseInt(participant_count);
    const newStatus = newBooked >= schedule.quota ? 'FULL' : 'READY';
    await schedule.update({
      booked_quota: newBooked,
      status: newStatus
    }, { transaction: t });

    // Auto record cash flow if DP paid
    if (dp > 0) {
      await CashFlow.create({
        type: 'MASUK',
        amount: dp,
        description: `Pembayaran ${paymentStatus} Booking ${bookingCode} - ${customer.customer_name} (${pkg.package_name}) via ${payment_method}`,
        transaction_date: new Date(),
        booking_id: booking.id,
        created_by: req.user ? req.user.id : null
      }, { transaction: t });
    }

    await t.commit();

    const createdBooking = await Booking.findByPk(booking.id, {
      include: [
        { model: Customer, as: 'customer' },
        { model: TourPackage, as: 'package' },
        { model: Schedule, as: 'schedule' },
        { model: Guide, as: 'guide' }
      ]
    });

    res.status(201).json({ success: true, data: createdBooking });
  } catch (err) {
    await t.rollback();
    res.status(400).json({ success: false, message: err.message });
  }
});

// Update booking (including Biaya Tambahan Lapangan & Pelunasan)
router.put('/bookings/:id', authenticateToken, checkPermission('bookings', 'edit'), async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id, {
      include: [{ model: TourPackage, as: 'package' }, { model: Schedule, as: 'schedule' }]
    });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking tidak ditemukan.' });

    const previousStatus = booking.booking_status;
    const previousPaymentStatus = booking.payment_status;

    let {
      participant_count,
      guide_id,
      payment_method,
      payment_status,
      booking_status,
      dp_amount,
      additional_cost,
      additional_cost_note
    } = req.body;

    let totalCost = parseFloat(booking.total_cost);
    let dp = dp_amount !== undefined ? parseFloat(dp_amount) : parseFloat(booking.dp_amount);
    let addCost = additional_cost !== undefined ? parseFloat(additional_cost) : parseFloat(booking.additional_cost);

    if (participant_count !== undefined || additional_cost !== undefined) {
      const pCount = participant_count !== undefined ? parseInt(participant_count) : booking.participant_count;
      const pkgPrice = parseFloat(booking.package.price);
      totalCost = (pkgPrice * pCount) + addCost;
    }

    const remaining = Math.max(0, totalCost - dp);

    let payStatus = payment_status || booking.payment_status;
    if (payment_status === undefined) {
      if (dp >= totalCost && totalCost > 0) {
        payStatus = 'LUNAS';
      } else if (dp > 0) {
        payStatus = 'DP';
      } else {
        payStatus = 'BELUM_BAYAR';
      }
    }

    await booking.update({
      participant_count: participant_count !== undefined ? participant_count : booking.participant_count,
      guide_id: guide_id !== undefined ? guide_id : booking.guide_id,
      payment_method: payment_method || booking.payment_method,
      payment_status: payStatus,
      booking_status: booking_status || booking.booking_status,
      dp_amount: dp,
      additional_cost: addCost,
      additional_cost_note: additional_cost_note !== undefined ? additional_cost_note : booking.additional_cost_note,
      total_cost: totalCost,
      remaining_balance: remaining
    });

    // Check cancellation
    if (booking_status && booking_status !== previousStatus) {
      const schedule = await Schedule.findByPk(booking.schedule_id);
      if (schedule) {
        if (booking_status === 'DIBATALKAN' && previousStatus !== 'DIBATALKAN') {
          const newBooked = Math.max(0, schedule.booked_quota - booking.participant_count);
          await schedule.update({
            booked_quota: newBooked,
            status: newBooked >= schedule.quota ? 'FULL' : 'READY'
          });
        } else if (previousStatus === 'DIBATALKAN' && booking_status !== 'DIBATALKAN') {
          const newBooked = schedule.booked_quota + booking.participant_count;
          await schedule.update({
            booked_quota: newBooked,
            status: newBooked >= schedule.quota ? 'FULL' : 'READY'
          });
        }
      }
    }

    // Auto cashflow on status change to LUNAS
    if (payStatus === 'LUNAS' && previousPaymentStatus !== 'LUNAS') {
      const settlement = totalCost - dp;
      if (settlement > 0) {
        await CashFlow.create({
          type: 'MASUK',
          amount: settlement,
          description: `Pelunasan Sisa Booking ${booking.booking_code} via ${booking.payment_method}`,
          transaction_date: new Date(),
          booking_id: booking.id,
          created_by: req.user ? req.user.id : null
        });
      }
    }

    const updated = await Booking.findByPk(booking.id, {
      include: [
        { model: Customer, as: 'customer' },
        { model: TourPackage, as: 'package' },
        { model: Schedule, as: 'schedule' },
        { model: Guide, as: 'guide' }
      ]
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/bookings/:id', authenticateToken, checkPermission('bookings', 'delete'), async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking tidak ditemukan.' });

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
    res.json({ success: true, message: 'Booking berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ========================
// CASH FLOWS (REST)
// ========================

router.get('/cash-flows', authenticateToken, checkPermission('cash_flows', 'view'), async (req, res) => {
  try {
    const { startDate, endDate, search } = req.query;
    const where = {};

    if (startDate && endDate) {
      where.transaction_date = {
        [Op.between]: [new Date(`${startDate} 00:00:00`), new Date(`${endDate} 23:59:59`)]
      };
    }
    if (search && search.trim() !== '') {
      where.description = { [Op.like]: `%${search.trim()}%` };
    }

    const flows = await CashFlow.findAll({
      where,
      include: [
        { model: Booking, as: 'booking' },
        { model: User, as: 'creator' }
      ],
      order: [['transaction_date', 'DESC'], ['id', 'DESC']]
    });

    let totalMasuk = 0;
    let totalKeluar = 0;
    flows.forEach(f => {
      const val = parseFloat(f.amount) || 0;
      if (f.type === 'MASUK') totalMasuk += val;
      else totalKeluar += val;
    });

    res.json({
      success: true,
      data: flows,
      summary: {
        totalMasuk,
        totalKeluar,
        saldoBersih: totalMasuk - totalKeluar,
        count: flows.length
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/cash-flows', authenticateToken, checkPermission('cash_flows', 'add'), async (req, res) => {
  try {
    const { type, amount, description, transaction_date, booking_id } = req.body;
    const flow = await CashFlow.create({
      type,
      amount,
      description,
      transaction_date: transaction_date || new Date(),
      booking_id: booking_id || null,
      created_by: req.user ? req.user.id : null
    });
    res.status(201).json({ success: true, data: flow });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/cash-flows/:id', authenticateToken, checkPermission('cash_flows', 'delete'), async (req, res) => {
  try {
    const flow = await CashFlow.findByPk(req.params.id);
    if (!flow) return res.status(404).json({ success: false, message: 'Transaksi tidak ditemukan.' });
    await flow.destroy();
    res.json({ success: true, message: 'Transaksi kas berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ========================
// ROLES & USERS (RBAC REST)
// ========================

router.get('/roles', authenticateToken, checkPermission('users_roles', 'view'), async (req, res) => {
  try {
    const roles = await Role.findAll({ order: [['id', 'ASC']] });
    res.json({ success: true, data: roles });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/roles', authenticateToken, checkPermission('users_roles', 'add'), async (req, res) => {
  try {
    const { name, description, permissions } = req.body;
    const role = await Role.create({ name, description, permissions });
    res.status(201).json({ success: true, data: role });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/roles/:id', authenticateToken, checkPermission('users_roles', 'edit'), async (req, res) => {
  try {
    const role = await Role.findByPk(req.params.id);
    if (!role) return res.status(404).json({ success: false, message: 'Peran tidak ditemukan.' });
    await role.update(req.body);
    res.json({ success: true, data: role });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/roles/:id', authenticateToken, checkPermission('users_roles', 'delete'), async (req, res) => {
  try {
    const role = await Role.findByPk(req.params.id);
    if (!role) return res.status(404).json({ success: false, message: 'Peran tidak ditemukan.' });
    const count = await User.count({ where: { role_id: role.id } });
    if (count > 0) {
      return res.status(400).json({
        success: false,
        message: `Tidak dapat menghapus peran: Masih terdapat ${count} pengguna yang menggunakan peran ini.`
      });
    }
    await role.destroy();
    res.json({ success: true, message: 'Peran berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/users', authenticateToken, checkPermission('users_roles', 'view'), async (req, res) => {
  try {
    const users = await User.findAll({
      include: [{ model: Role, as: 'role' }],
      attributes: { exclude: ['password'] },
      order: [['id', 'ASC']]
    });
    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/users', authenticateToken, checkPermission('users_roles', 'add'), async (req, res) => {
  try {
    const { name, username, password, role_id, is_active } = req.body;
    const existing = await User.findOne({ where: { username } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Username sudah digunakan.' });
    }
    const user = await User.create({
      name,
      username,
      password,
      role_id,
      is_active: is_active !== undefined ? is_active : true
    });
    const result = await User.findByPk(user.id, {
      include: [{ model: Role, as: 'role' }],
      attributes: { exclude: ['password'] }
    });
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/users/:id', authenticateToken, checkPermission('users_roles', 'edit'), async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });

    const updateData = { ...req.body };
    if (!updateData.password) {
      delete updateData.password;
    }

    if (updateData.username && updateData.username !== user.username) {
      const existing = await User.findOne({ where: { username: updateData.username } });
      if (existing) {
        return res.status(400).json({ success: false, message: 'Username sudah digunakan.' });
      }
    }

    await user.update(updateData);
    const result = await User.findByPk(user.id, {
      include: [{ model: Role, as: 'role' }],
      attributes: { exclude: ['password'] }
    });
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/users/:id', authenticateToken, checkPermission('users_roles', 'delete'), async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
    await user.destroy();
    res.json({ success: true, message: 'Pengguna berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// App settings CMS update
router.put('/settings', authenticateToken, checkPermission('packages', 'edit'), async (req, res) => {
  try {
    let setting = await AppSetting.findOne();
    if (!setting) {
      setting = await AppSetting.create(req.body);
    } else {
      await setting.update(req.body);
    }
    res.json({ success: true, data: setting });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

