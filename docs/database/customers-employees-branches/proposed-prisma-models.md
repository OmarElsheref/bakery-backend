# Illustrative Prisma Model Fragments

> **Documentation examples only.** Prisma is not installed/configured and no major version is pinned. Fragments below illustrate the Phase 4.1/4.2-era Prisma ORM 7 `@map`/`@@map` style; they are not a recommendation to adopt v7, are not validated, are incomplete, and must not be copied into `schema.prisma` or used to create migrations. Prisma ORM 8 has changed parts of its schema syntax and index support; select a version before producing executable models.

## Identity and branch profile mapping

The relation to `User` extends the Phase 4.2 model; the snippet is not a replacement for that full model. These fragments illustrate explicit relation ownership, snake_case mapping, native PostgreSQL types, and `RESTRICT` actions.

```prisma
// Illustrative fragment only — not executable or version-validated.
model User {
  id              String           @id @default(uuid(7)) @db.Uuid
  customerProfile CustomerProfile?
  employeeProfile EmployeeProfile?

  @@map("users")
}

model Branch {
  id          String   @id @default(uuid(7)) @db.Uuid
  branchCode  String   @unique(map: "uq_branches_code") @map("branch_code") @db.VarChar(32)
  nameEn      String   @map("name_en") @db.VarChar(140)
  nameAr      String?  @map("name_ar") @db.VarChar(140)
  countryCode String   @map("country_code") @db.Char(2)
  city        String   @db.VarChar(120)
  addressLine1 String  @map("address_line_1") @db.VarChar(240)
  latitude    Decimal? @db.Decimal(9, 6)
  longitude   Decimal? @db.Decimal(9, 6)
  timeZone    String   @map("time_zone") @db.VarChar(64)
  branchStatus String  @map("branch_status") @db.VarChar(32)
  createdAt   DateTime @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt   DateTime @updatedAt @map("updated_at") @db.Timestamptz(3)

  customerProfiles CustomerProfile[]
  employees      EmployeeBranchAssignment[]
  weeklyHours    BranchWorkingHour[]
  specialHours   BranchSpecialHour[]
  statusHistory  BranchStatusHistory[]

  @@map("branches")
}

model CustomerProfile {
  id                String    @id @default(uuid(7)) @db.Uuid
  userId            String    @unique(map: "uq_customer_profiles_user") @map("user_id") @db.Uuid
  preferredBranchId String?   @map("preferred_branch_id") @db.Uuid
  profileStatus     String    @map("profile_status") @db.VarChar(16)
  createdAt         DateTime  @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt         DateTime  @updatedAt @map("updated_at") @db.Timestamptz(3)
  archivedAt        DateTime? @map("archived_at") @db.Timestamptz(3)
  user              User      @relation(fields: [userId], references: [id], onDelete: Restrict)
  preferredBranch   Branch?   @relation(fields: [preferredBranchId], references: [id], onDelete: Restrict)
  addresses         CustomerAddress[]

  @@map("customer_profiles")
}

model CustomerAddress {
  id                String    @id @default(uuid(7)) @db.Uuid
  customerProfileId String    @map("customer_profile_id") @db.Uuid
  recipientName     String    @map("recipient_name") @db.VarChar(160)
  recipientPhone    String?   @map("recipient_phone") @db.VarChar(16)
  countryCode       String    @map("country_code") @db.Char(2)
  city              String    @db.VarChar(120)
  addressLine1      String    @map("address_line_1") @db.VarChar(240)
  latitude          Decimal?  @db.Decimal(9, 6)
  longitude         Decimal?  @db.Decimal(9, 6)
  isDefault         Boolean   @default(false) @map("is_default")
  archivedAt        DateTime? @map("archived_at") @db.Timestamptz(3)
  customerProfile   CustomerProfile @relation(fields: [customerProfileId], references: [id], onDelete: Restrict)

  @@index([customerProfileId, archivedAt])
  @@map("customer_addresses")
}
```

## Employee and schedule mapping

```prisma
// Illustrative fragment only — omitted fields/models are intentional.
model EmployeeProfile {
  id                 String    @id @default(uuid(7)) @db.Uuid
  userId             String    @unique(map: "uq_employee_profiles_user") @map("user_id") @db.Uuid
  employeeCode       String    @unique(map: "uq_employee_profiles_code") @map("employee_code") @db.VarChar(32)
  departmentId       String?   @map("department_id") @db.Uuid
  jobPositionId      String?   @map("job_position_id") @db.Uuid
  reportingManagerId String?   @map("reporting_manager_employee_id") @db.Uuid
  employmentType     String    @map("employment_type") @db.VarChar(24)
  employmentStatus   String    @map("employment_status") @db.VarChar(32)
  hiredOn            DateTime  @map("hired_on") @db.Date
  terminatedOn       DateTime? @map("terminated_on") @db.Date
  user               User      @relation(fields: [userId], references: [id], onDelete: Restrict)
  manager            EmployeeProfile? @relation("EmployeeManager", fields: [reportingManagerId], references: [id], onDelete: Restrict)
  reports            EmployeeProfile[] @relation("EmployeeManager")
  branchAssignments  EmployeeBranchAssignment[]

  @@map("employee_profiles")
}

model EmployeeBranchAssignment {
  id                String   @id @default(uuid(7)) @db.Uuid
  employeeProfileId String   @map("employee_profile_id") @db.Uuid
  branchId          String   @map("branch_id") @db.Uuid
  assignmentStatus  String   @map("assignment_status") @db.VarChar(16)
  isPrimary         Boolean  @default(false) @map("is_primary")
  startsOn          DateTime @map("starts_on") @db.Date
  endsOn            DateTime? @map("ends_on") @db.Date
  employee          EmployeeProfile @relation(fields: [employeeProfileId], references: [id], onDelete: Restrict)
  branch            Branch   @relation(fields: [branchId], references: [id], onDelete: Restrict)

  @@index([employeeProfileId, assignmentStatus, startsOn])
  @@index([branchId, assignmentStatus, employeeProfileId])
  @@map("employee_branch_assignments")
}

model BranchWorkingHour {
  id            String    @id @default(uuid(7)) @db.Uuid
  branchId      String    @map("branch_id") @db.Uuid
  isoDayOfWeek  Int       @map("iso_day_of_week") @db.SmallInt
  periodNumber  Int       @map("period_number") @db.SmallInt
  opensAtLocal  DateTime? @map("opens_at_local") @db.Time(0)
  closesAtLocal DateTime? @map("closes_at_local") @db.Time(0)
  closesNextDay Boolean   @default(false) @map("closes_next_day")
  isAllDay      Boolean   @default(false) @map("is_all_day")
  branch        Branch    @relation(fields: [branchId], references: [id], onDelete: Restrict)

  @@unique([branchId, isoDayOfWeek, periodNumber], map: "uq_branch_working_hours_period")
  @@map("branch_working_hours")
}
```

These fragments omit Department, JobPosition, EmployeeEmploymentHistory, BranchSpecialHour, BranchStatusHistory, other scalar fields, several inverse relations, generator/datasource setup, and all partial indexes/check constraints. Exact native attribute spelling differs by Prisma major and must be checked against the pinned version.

## Custom constraints and version checks

Coordinate checks; employment date/status consistency; manager-cycle prevention; schedule and special-hours overlap; branch assignment/authorization cross-row consistency; and allowed status transitions are not fully expressed in these snippets. Use reviewed custom PostgreSQL SQL later if the chosen Prisma version cannot model a required constraint. Prisma ORM 8 current documentation describes partial-index authoring, but exclusion constraints and recurring local-schedule semantics still need database-specific validation. No extension is assumed installed. These fragments have not been compiled or schema-validated.
