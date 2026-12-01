import { PrismaClient } from "@prisma/client";
import { createClient } from "@supabase/supabase-js";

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
    email: "demo.perusahaan1@jobboard.test",
    password: "KELOMPOK5",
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
    email: "demo.perusahaan2@jobboard.test",
    password: "KELOMPOK5",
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
    email: "demo.perusahaan3@jobboard.test",
    password: "KELOMPOK5",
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
    email: "demo.perusahaan4@jobboard.test",
    password: "KELOMPOK5",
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
    email: "demo.perusahaan5@jobboard.test",
    password: "KELOMPOK5",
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

const demoApplicants = [
  { email: "demo.pelamar1@jobboard.test", name: "Alya Pratama", status: "dikirim" },
  { email: "demo.pelamar2@jobboard.test", name: "Bima Saputra", status: "diterima" },
  { email: "demo.pelamar3@jobboard.test", name: "Citra Lestari", status: "ditolak" },
  { email: "demo.pelamar4@jobboard.test", name: "Dimas Putra", status: "dikirim" },
  { email: "demo.pelamar5@jobboard.test", name: "Eka Maharani", status: "diterima" },
].map((applicant) => ({ ...applicant, password: "KELOMPOK5" }));

function makeDemoCv(name) {
  const clean = (value) => value.replace(/[^\x20-\x7E]/g, "").replace(/[\\()]/g, "\\$&");
  const stream = `BT /F1 20 Tf 50 760 Td (${clean(name)}) Tj /F1 12 Tf 0 -32 Td (Curriculum Vitae - Dokumen contoh JobBoard) Tj 0 -24 Td (Profil dummy untuk kebutuhan pengujian aplikasi.) Tj 0 -24 Td (Keahlian: komunikasi, kolaborasi, pemecahan masalah.) Tj 0 -24 Td (Kontak: ${clean(name.toLowerCase().replaceAll(" ", "."))}@example.test) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let index = 0; index < objects.length; index += 1) {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${objects[index]}\nendobj\n`;
  }
  const xrefOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, "ascii");
}

function makeDemoAvatar(index) {
  const colors = ["#d6e4dc", "#e8d6c7", "#d9dff0", "#ead7dd", "#dbe6c9"];
  const background = colors[index % colors.length];
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" rx="80" fill="${background}"/><circle cx="80" cy="58" r="29" fill="#bd8061"/><path d="M28 151c4-35 24-54 52-54s48 19 52 54" fill="#55483e"/><path d="M51 56c1-24 13-38 31-38 19 0 29 14 28 37-9-5-18-14-24-23-8 12-20 20-35 24" fill="#342e2a"/></svg>`, "utf8");
}

async function findAuthUser(email) {
  for (let page = 1; ; page += 1) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    const user = data.users.find((item) => item.email?.toLowerCase() === email.toLowerCase());
    if (user || data.users.length < 1000) return user ?? null;
  }
}

async function seed() {
  const authUserIds = new Map();
  for (const [index, company] of companies.entries()) {
    let existingUser = await findAuthUser(company.email);
    // Migrasikan identitas perusahaan contoh dari seed lama tanpa menggandakan
    // akun, sehingga data lamaran lama tetap menempel ke perusahaan yang benar.
    if (!existingUser) existingUser = await findAuthUser(`seed-company-${index + 1}@example.invalid`);

    if (existingUser) {
      const { data, error } = await supabaseAdmin.auth.admin.updateUserById(existingUser.id, {
        email: company.email,
        password: company.password,
        email_confirm: true,
        user_metadata: { full_name: company.name },
      });
      if (error) throw error;
      existingUser = data.user;
    } else {
      const { data, error } = await supabaseAdmin.auth.admin.createUser({
        email: company.email,
        password: company.password,
        email_confirm: true,
        user_metadata: { full_name: company.name },
      });
      if (error) throw error;
      existingUser = data.user;
    }
    authUserIds.set(company.email, existingUser.id);
  }

  let adminAuthUser = await findAuthUser(demoAdmin.email);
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

  const applicantAuthUsers = new Map();
  for (const applicant of demoApplicants) {
    let authUser = await findAuthUser(applicant.email);
    if (authUser) {
      const { data, error } = await supabaseAdmin.auth.admin.updateUserById(authUser.id, {
        password: applicant.password,
        email_confirm: true,
        user_metadata: { full_name: applicant.name },
      });
      if (error) throw error;
      authUser = data.user;
    } else {
      const { data, error } = await supabaseAdmin.auth.admin.createUser({
        email: applicant.email,
        password: applicant.password,
        email_confirm: true,
        user_metadata: { full_name: applicant.name },
      });
      if (error) throw error;
      authUser = data.user;
    }
    applicantAuthUsers.set(applicant.email, authUser.id);
  }

  const storage = supabaseAdmin.storage.from("application-files");
  const cvKeys = new Map();
  const avatarKeys = new Map();
  for (const [index, applicant] of demoApplicants.entries()) {
    const userId = applicantAuthUsers.get(applicant.email);
    const key = `${userId}/demo-cv.pdf`;
    const { error } = await storage.upload(key, makeDemoCv(applicant.name), {
      contentType: "application/pdf",
      upsert: true,
    });
    if (error) throw new Error(`Gagal mengunggah CV dummy (${error.message}). Pastikan bucket application-files tersedia.`);
    cvKeys.set(applicant.email, key);

    const avatarKey = `${userId}/demo-avatar.svg`;
    const { error: avatarError } = await storage.upload(avatarKey, makeDemoAvatar(index), {
      contentType: "image/svg+xml",
      upsert: true,
    });
    if (avatarError) throw new Error(`Gagal mengunggah avatar dummy (${avatarError.message}). Pastikan bucket application-files mengizinkan image/svg+xml.`);
    avatarKeys.set(applicant.email, avatarKey);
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
        update: { email: company.email, fullName: company.name, role: "perusahaan", isActive: true },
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
      update: { email: demoAdmin.email, fullName: demoAdmin.name, role: "admin", isActive: true },
      create: { id: adminAuthUser.id, email: demoAdmin.email, fullName: demoAdmin.name, role: "admin" },
    });

    for (const [index, applicant] of demoApplicants.entries()) {
      const applicantId = applicantAuthUsers.get(applicant.email);
      await tx.user.upsert({
        where: { id: applicantId },
        update: { email: applicant.email, fullName: applicant.name, role: "pelamar", isActive: true },
        create: { id: applicantId, email: applicant.email, fullName: applicant.name, role: "pelamar" },
      });
      await tx.applicantProfile.upsert({
        where: { userId: applicantId },
        update: { cvKey: cvKeys.get(applicant.email), avatarKey: avatarKeys.get(applicant.email), phone: `08120000000${index + 1}`, education: "S1 (Data Contoh)", location: "Indonesia" },
        create: { userId: applicantId, cvKey: cvKeys.get(applicant.email), avatarKey: avatarKeys.get(applicant.email), phone: `08120000000${index + 1}`, education: "S1 (Data Contoh)", location: "Indonesia" },
      });

      const job = companies[index].jobs[0];
      const appliedAt = new Date(Date.now() - (index + 1) * 24 * 60 * 60 * 1000);
      await tx.application.upsert({
        where: { jobId_applicantId: { jobId: job.id, applicantId } },
        update: { cvKey: cvKeys.get(applicant.email), status: applicant.status, appliedAt },
        create: { jobId: job.id, applicantId, cvKey: cvKeys.get(applicant.email), status: applicant.status, appliedAt },
      });
    }
  });

  console.log(`Seed selesai: ${companies.length} perusahaan, ${companies.reduce((sum, company) => sum + company.jobs.length, 0)} lowongan, ${demoApplicants.length} pelamar, ${demoApplicants.length} lamaran berstatus campuran, dan akun admin ${demoAdmin.email}.`);
}

seed()
  .catch((error) => {
    console.error("Seed data gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
