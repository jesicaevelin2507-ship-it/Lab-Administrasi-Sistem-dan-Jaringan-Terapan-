const typeDefs = `#graphql
  scalar Date

  type Role {
    id: ID!
    name: String!
    description: String
    permissions: String!
    createdAt: String
    updatedAt: String
  }

  type User {
    id: ID!
    role_id: ID!
    name: String!
    username: String!
    is_active: Boolean!
    role: Role
    createdAt: String
    updatedAt: String
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type TourPackage {
    id: ID!
    package_name: String!
    price: Float!
    description: String!
    visit_list: String!
    image_url: String
    is_published: Boolean!
    schedules: [Schedule]
    createdAt: String
    updatedAt: String
  }

  type Schedule {
    id: ID!
    package_id: ID!
    schedule_date: String!
    start_time: String!
    end_time: String!
    quota: Int!
    booked_quota: Int!
    remaining_quota: Int!
    status: String!
    package: TourPackage
    createdAt: String
    updatedAt: String
  }

  type Guide {
    id: ID!
    guide_name: String!
    phone: String!
    status: String!
    createdAt: String
    updatedAt: String
  }

  type Customer {
    id: ID!
    customer_name: String!
    whatsapp_number: String!
    bookings: [Booking]
    createdAt: String
    updatedAt: String
  }

  type Booking {
    id: ID!
    booking_code: String!
    booking_date: String!
    participant_count: Int!
    total_cost: Float!
    dp_amount: Float!
    additional_cost: Float!
    additional_cost_note: String
    remaining_balance: Float!
    payment_method: String!
    payment_status: String!
    booking_status: String!
    customer_id: ID!
    package_id: ID!
    schedule_id: ID!
    guide_id: ID
    customer: Customer
    package: TourPackage
    schedule: Schedule
    guide: Guide
    cash_flows: [CashFlow]
    createdAt: String
    updatedAt: String
  }

  type CashFlow {
    id: ID!
    type: String!
    amount: Float!
    description: String!
    transaction_date: String!
    booking_id: ID
    created_by: ID
    booking: Booking
    creator: User
    createdAt: String
    updatedAt: String
  }

  type CashFlowSummary {
    totalMasuk: Float!
    totalKeluar: Float!
    saldoBersih: Float!
    count: Int!
  }

  type AppSetting {
    id: ID!
    company_name: String!
    whatsapp_number: String!
    company_address: String
    company_email: String
    invoice_footer: String
  }

  type DashboardStats {
    totalBookings: Int!
    totalRevenue: Float!
    totalIncome: Float!
    totalExpense: Float!
    saldoBersih: Float!
    totalReadySchedules: Int!
    totalCustomers: Int!
    recentBookings: [Booking]
    upcomingSchedules: [Schedule]
  }

  input BookingInput {
    customer_name: String!
    whatsapp_number: String!
    customer_id: ID
    package_id: ID!
    schedule_id: ID!
    guide_id: ID
    participant_count: Int!
    dp_amount: Float
    payment_method: String!
    payment_status: String
    booking_status: String
    additional_cost: Float
    additional_cost_note: String
  }

  type Query {
    me: User
    roles: [Role]
    role(id: ID!): Role
    users: [User]
    user(id: ID!): User
    tourPackages(isPublishedOnly: Boolean): [TourPackage]
    tourPackage(id: ID!): TourPackage
    schedules(status: String, packageId: ID): [Schedule]
    readySchedules: [Schedule]
    guides(status: String): [Guide]
    customers: [Customer]
    customer(id: ID!): Customer
    bookings(
      search: String
      startDate: String
      endDate: String
      status: String
      paymentStatus: String
    ): [Booking]
    booking(id: ID!): Booking
    bookingByCode(code: String!): Booking
    cashFlows(startDate: String, endDate: String, search: String): [CashFlow]
    cashFlowSummary(startDate: String, endDate: String): CashFlowSummary
    dashboardStats(startDate: String, endDate: String): DashboardStats
    appSetting: AppSetting
  }

  type Mutation {
    login(username: String!, password: String!): AuthPayload

    # Tour Package
    createPackage(
      package_name: String!
      price: Float!
      description: String!
      visit_list: String!
      image_url: String
      is_published: Boolean
    ): TourPackage

    updatePackage(
      id: ID!
      package_name: String
      price: Float
      description: String
      visit_list: String
      image_url: String
      is_published: Boolean
    ): TourPackage

    deletePackage(id: ID!): Boolean

    # Schedule
    createSchedule(
      package_id: ID!
      schedule_date: String!
      start_time: String!
      end_time: String!
      quota: Int!
      status: String
    ): Schedule

    updateSchedule(
      id: ID!
      package_id: ID
      schedule_date: String
      start_time: String
      end_time: String
      quota: Int
      status: String
    ): Schedule

    deleteSchedule(id: ID!): Boolean

    # Guide
    createGuide(
      guide_name: String!
      phone: String!
      status: String
    ): Guide

    updateGuide(
      id: ID!
      guide_name: String
      phone: String
      status: String
    ): Guide

    deleteGuide(id: ID!): Boolean

    # Customer
    createCustomer(
      customer_name: String!
      whatsapp_number: String!
    ): Customer

    updateCustomer(
      id: ID!
      customer_name: String!
      whatsapp_number: String!
    ): Customer

    deleteCustomer(id: ID!): Boolean

    # Booking
    createBooking(input: BookingInput!): Booking
    updateBooking(
      id: ID!
      participant_count: Int
      guide_id: ID
      payment_method: String
      payment_status: String
      booking_status: String
      dp_amount: Float
      additional_cost: Float
      additional_cost_note: String
    ): Booking
    addAdditionalCost(id: ID!, additional_cost: Float!, additional_cost_note: String): Booking
    deleteBooking(id: ID!): Boolean

    # Cash Flow
    createCashFlow(
      type: String!
      amount: Float!
      description: String!
      transaction_date: String
      booking_id: ID
    ): CashFlow

    deleteCashFlow(id: ID!): Boolean

    # Roles & Users (RBAC)
    createRole(name: String!, description: String, permissions: String!): Role
    updateRole(id: ID!, name: String, description: String, permissions: String): Role
    deleteRole(id: ID!): Boolean

    createUser(
      name: String!
      username: String!
      password: String!
      role_id: ID!
      is_active: Boolean
    ): User

    updateUser(
      id: ID!
      name: String
      username: String
      password: String
      role_id: ID
      is_active: Boolean
    ): User

    deleteUser(id: ID!): Boolean

    # App Setting (CMS)
    updateAppSetting(
      company_name: String
      whatsapp_number: String
      company_address: String
      company_email: String
      invoice_footer: String
    ): AppSetting
  }
`;

module.exports = typeDefs;

