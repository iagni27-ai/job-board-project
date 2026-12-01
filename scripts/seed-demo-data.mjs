import { PrismaClient } from "@prisma/client";
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";

const prisma = new PrismaClient();
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } },
);

const categories = [
  { id: "40000000-0000-4000-8000-000000000001", name: "Teknologi", slug: "teknologi" },
  { id: "40000000-0000-4000-8000-000000000002", name: "Desain", slug: "desain" },
  { id: "40000000-0000-4000-8000-000000000003", name: "Pemasaran", slug: "pemasaran" },
  { id: "40000000-0000-4000-8000-000000000004", name: "Keuangan", slug: "keuangan" },
  { id: "40000000-0000-4000-8000-000000000005", name: "Operasional", slug: "operasional" },
];

const companies = [
  {
    id: "20000000-0000-4000-8000-000000000001",
    email: "seed-company-1@example.invalid",
    name: "Nusantara Digital",
    location: "Jakarta Selatan",
    website: "https://nusantaradigital.example",
    description: "Perusahaan teknologi yang membangun produk digital untuk kebutuhan sehari-hari.",
    jobs: [
      { id: "30000000-0000-4000-8000-000000000001", title: "Backend Developer", category: "teknologi", jobType: "full_time", location: "Jakarta Selatan", salaryMin: 9000000, salaryMax: 15000000 },
      { id: "30000000-0000-4000-8000-000000000002", title: "Product Designer", category: "desain", jobType: "full_time", location: "Hybrid - Jakarta", salaryMin: 8000000, salaryMax: 13000000 },
    ],
  },
  {
    id: "20000000-0000-4000-8000-000000000002",
    email: "seed-company-2@example.invalid",
    name: "Pijar Kreatif Indonesia",
    location: "Bandung",
    website: "https://pijarkreatif.example",
    description: "Studio kreatif yang membantu brand tumbuh melalui strategi dan karya yang relevan.",
    jobs: [
      { id: "30000000-0000-4000-8000-000000000003", title: "Digital Marketing Specialist", category: "pemasaran", jobType: "full_time", location: "Bandung", salaryMin: 6500000, salaryMax: 10000000 },
      { id: "30000000-0000-4000-8000-000000000004", title: "Graphic Designer", category: "desain", jobType: "kontrak", location: "Remote", salaryMin: 5500000, salaryMax: 8500000 },
    ],
  },
  {
    id: "20000000-0000-4000-8000-000000000003",
    email: "seed-company-3@example.invalid",
    name: "Arunika Finansial",
    location: "Jakarta Pusat",
    website: "https://arunikafinansial.example",
    description: "Layanan finansial digital yang berfokus pada akses keuangan yang mudah dan transparan.",
    jobs: [
      { id: "30000000-0000-4000-8000-000000000005", title: "Financial Analyst", category: "keuangan", jobType: "full_time", location: "Jakarta Pusat", salaryMin: 8000000, salaryMax: 12000000 },
      { id: "30000000-0000-4000-8000-000000000006", title: "Data Analyst", category: "teknologi", jobType: "full_time", location: "Hybrid - Jakarta", salaryMin: 8500000, salaryMax: 14000000 },
    ],
  },
  {
    id: "20000000-0000-4000-8000-000000000004",
    email: "seed-company-4@example.invalid",
    name: "Bumi Pangan Sejahtera",
    location: "Yogyakarta",
    website: "https://bumipangan.example",
    description: "Bisnis pangan lokal yang menghubungkan petani, produsen, dan pelanggan.",
    jobs: [
      { id: "30000000-0000-4000-8000-000000000007", title: "Operations Coordinator", category: "operasional", jobType: "full_time", location: "Yogyakarta", salaryMin: 6000000, salaryMax: 9000000 },
      { id: "30000000-0000-4000-8000-000000000008", title: "Social Media Specialist", category: "pemasaran", jobType: "part_time", location: "Yogyakarta", salaryMin: 4000000, salaryMax: 6500000 },
    ],
  },
  {
    id: "20000000-0000-4000-8000-000000000005",
    email: "seed-company-5@example.invalid",
    name: "Lintas Karya Logistik",
    location: "Surabaya",
    website: "https://lintaskarya.example",
    description: "Perusahaan logistik yang mengembangkan layanan pengiriman antarkota.",
    jobs: [
      { id: "30000000-0000-4000-8000-000000000009", title: "Logistics Operations Staff", category: "operasional", jobType: "full_time", location: "Surabaya", salaryMin: 5000000, salaryMax: 7500000 },
      { id: "30000000-0000-4000-8000-000000000010", title: "Accountant", category: "keuangan", jobType: "full_time", location: "Surabaya", salaryMin: 6500000, salaryMax: 9500000 },
    ],
  },
];

const demoAdmin = {
  email: "demo.admin@jobboard.test",
  password: "KELOMPOK5",
  name: "Demo Administrator",
};

async function seed() {
  const authUserIds = new Map();
  for (const company of companies) {
    let existingUser = null;
    for (let page = 1; !existingUser; page += 1) {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) throw error;
      existingUser = data.users.find((user) => user.email?.toLowerCase() === company.email);
      if (existingUser || data.users.length < 1000) break;
    }

    if (!existingUser) {
      const { data, error } = await supabaseAdmin.auth.admin.createUser({
        email: company.email,
        password: randomBytes(32).toString("base64url"),
        email_confirm: true,
        user_metadata: { full_name: company.name },
      });
      if (error) throw error;
      existingUser = data.user;
    }
    authUserIds.set(company.email, existingUser.id);
  }

  let adminAuthUser = null;
  for (let page = 1; !adminAuthUser; page += 1) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    adminAuthUser = data.users.find((user) => user.email?.toLowerCase() === demoAdmin.email);
    if (adminAuthUser || data.users.length < 1000) break;
  }
  if (adminAuthUser) {
    const { data, error } = await supabaseAdmin.auth.admin.updateUserById(adminAuthUser.id, {
      password: demoAdmin.password,
      email_confirm: true,
      user_metadata: { full_name: demoAdmin.name },
    });
    if (error) throw error;
    adminAuthUser = data.user;
  } else {
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: demoAdmin.email,
      password: demoAdmin.password,
      email_confirm: true,
      user_metadata: { full_name: demoAdmin.name },
    });
    if (error) throw error;
    adminAuthUser = data.user;
  }

  await prisma.$transaction(async (tx) => {
    const categoryBySlug = new Map();
    for (const category of categories) {
      const saved = await tx.category.upsert({
        where: { slug: category.slug },
        update: {},
        create: category,
      });
      categoryBySlug.set(category.slug, saved.id);
    }

    for (const company of companies) {
      const userId = authUserIds.get(company.email);
      const user = await tx.user.upsert({
        where: { id: userId },
        update: { email: company.email, fullName: company.name, role: "perusahaan" },
        create: { id: userId, email: company.email, fullName: company.name, role: "perusahaan" },
      });

      const savedCompany = await tx.company.upsert({
        where: { userId: user.id },
        update: {
          name: company.name,
          description: company.description,
          location: company.location,
          website: company.website,
        },
        create: {
          id: company.id,
          userId: user.id,
          name: company.name,
          description: company.description,
          location: company.location,
          website: company.website,
        },
      });

      for (const job of company.jobs) {
        const content = {
          title: job.title,
          description: `${job.title} bergabung dengan ${company.name} untuk membantu tim mengembangkan layanan yang bermanfaat. Bekerja sama dengan tim lintas fungsi, menyelesaikan target pekerjaan, dan ikut meningkatkan kualitas proses kerja.`,
          responsibilities: ["Mengerjakan target sesuai rencana tim", "Berkolaborasi dengan rekan lintas fungsi", "Mendokumentasikan hasil pekerjaan dan perkembangannya"],
          qualifications: ["Memiliki komunikasi dan kerja sama yang baik", "Teliti, bertanggung jawab, dan mau belajar", "Memiliki pengalaman atau portofolio yang relevan"],
          location: job.location,
          jobType: job.jobType,
          salaryMin: job.salaryMin,
          salaryMax: job.salaryMax,
          status: "aktif",
          deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
          companyId: savedCompany.id,
          categoryId: categoryBySlug.get(job.category),
        };
        await tx.job.upsert({
          where: { id: job.id },
          update: content,
          create: { id: job.id, ...content },
        });
      }
    }

    await tx.user.upsert({
      where: { id: adminAuthUser.id },
      update: { email: demoAdmin.email, fullName: demoAdmin.name, role: "admin" },
      create: { id: adminAuthUser.id, email: demoAdmin.email, fullName: demoAdmin.name, role: "admin" },
    });
  });

  console.log(`Seed selesai: ${companies.length} perusahaan, ${companies.reduce((sum, company) => sum + company.jobs.length, 0)} lowongan contoh, dan akun demo admin ${demoAdmin.email}.`);
}

seed()
  .catch((error) => {
    console.error("Seed data gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
