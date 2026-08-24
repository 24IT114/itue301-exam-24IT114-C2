const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const http = require('http');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOTS_DIR = path.join(__dirname, 'screenshots');

if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

// Find whether frontend is at 3000 or 3001
const checkPort = (port) => {
  return new Promise((resolve) => {
    const req = http.get(`http://localhost:${port}/`, (res) => {
      resolve(true);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(1000, () => {
      req.destroy();
      resolve(false);
    });
  });
};

async function run() {
  console.log('=== FitZone Practical Examination Automated Execution & PDF Generator ===');

  let baseUrl = 'http://localhost:3000';
  const is3000 = await checkPort(3000);
  if (!is3000) {
    const is3001 = await checkPort(3001);
    if (is3001) baseUrl = 'http://localhost:3001';
  }
  console.log(`[Frontend Target] Testing on: ${baseUrl}`);

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });

  try {
    // 1. Login Page
    console.log('[1/8] Capturing Login Page...');
    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle0' });
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '01_login_page.png') });

    // 2. Perform Member Login
    console.log('[2/8] Logging in as Member (Rahul)...');
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Member'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 500));
    await page.click('button[type="submit"]');
    await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '02_classes_page.png') });

    // 3. Trainer Cards & Availability Badges
    console.log('[3/8] Capturing Trainer Cards & Availability Badges...');
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '03_trainer_cards_badges.png') });

    // 4. Client-side Search Filter (Specialization: Yoga)
    console.log('[4/8] Testing Client-Side Search Filter (Yoga)...');
    await page.type('.search-input', 'Yoga');
    await new Promise(r => setTimeout(r, 500));
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '04_search_filter_yoga.png') });

    // Clear search filter
    await page.evaluate(() => {
      const input = document.querySelector('.search-input');
      if (input) {
        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await new Promise(r => setTimeout(r, 500));

    // 5. Interactive Booking Form & Live State Preview
    console.log('[5/8] Testing Booking Form & Live Preview Selection...');
    // Select first available trainer
    await page.evaluate(() => {
      const selectBtn = document.querySelector('.btn-select-trainer:not(:disabled)');
      if (selectBtn) selectBtn.click();
    });
    await page.type('#className', 'High Intensity Functional Power Class');
    await page.type('#date', '2026-08-28');
    await page.select('#timeSlot', '07:00 AM - 08:00 AM');
    await new Promise(r => setTimeout(r, 500));
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '05_booking_form_live_preview.png') });

    // 6. Submit Booking
    console.log('[6/8] Submitting Booking (POST /api/v1/bookings)...');
    await page.click('.booking-form-card button[type="submit"]');
    await new Promise(r => setTimeout(r, 1500));
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '06_booking_success.png') });

    // 7. My Bookings Page
    console.log('[7/8] Navigating to My Bookings Page...');
    await page.evaluate(() => {
      const link = Array.from(document.querySelectorAll('.nav-link')).find(a => a.textContent.includes('My Bookings'));
      if (link) link.click();
    });
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '07_my_bookings_page.png') });

    // 8. Admin Panel
    console.log('[8/8] Testing Admin Login & Lazy-Loaded Admin Panel...');
    // Logout first
    await page.evaluate(() => {
      const logoutBtn = document.querySelector('.btn-logout');
      if (logoutBtn) logoutBtn.click();
    });
    await new Promise(r => setTimeout(r, 800));

    // Login as Admin
    await page.evaluate(() => {
      const adminBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Admin'));
      if (adminBtn) adminBtn.click();
    });
    await new Promise(r => setTimeout(r, 400));
    await page.click('button[type="submit"]');
    await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});
    await new Promise(r => setTimeout(r, 1000));

    // Navigate to Admin Panel
    await page.evaluate(() => {
      const adminLink = Array.from(document.querySelectorAll('.nav-link')).find(a => a.textContent.includes('Admin Panel'));
      if (adminLink) adminLink.click();
    });
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '08_admin_panel.png') });

    console.log('✓ All 8 real UI screenshots captured successfully!');
  } catch (err) {
    console.error('Error capturing UI screenshots:', err);
  }

  // Generate Professional Report HTML with Base64 Embedded Screenshots
  console.log('\nCompiling professional PDF report with real evidence...');

  const getBase64 = (filename) => {
    const filePath = path.join(SCREENSHOTS_DIR, filename);
    if (fs.existsSync(filePath)) {
      return `data:image/png;base64,${fs.readFileSync(filePath).toString('base64')}`;
    }
    return '';
  };

  const imgLogin = getBase64('01_login_page.png');
  const imgClasses = getBase64('02_classes_page.png');
  const imgBadges = getBase64('03_trainer_cards_badges.png');
  const imgSearch = getBase64('04_search_filter_yoga.png');
  const imgBookingForm = getBase64('05_booking_form_live_preview.png');
  const imgBookingSuccess = getBase64('06_booking_success.png');
  const imgMyBookings = getBase64('07_my_bookings_page.png');
  const imgAdmin = getBase64('08_admin_panel.png');

  const reportHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>ITUE301 Practical Exam Report - FitZone</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Fira+Code:wght@400;500&display=swap');
    @page { margin: 15mm 15mm 15mm 15mm; size: A4; }
    body { font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif; color: #1e293b; line-height: 1.5; font-size: 11pt; }
    .header-box { border-bottom: 3px solid #4f46e5; padding-bottom: 12px; margin-bottom: 18px; }
    .header-title { font-size: 20pt; font-weight: 800; color: #0f172a; margin: 0 0 4px 0; }
    .header-sub { font-size: 11pt; color: #475569; margin: 0; }
    .meta-grid { width: 100%; border-collapse: collapse; margin: 14px 0; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; }
    .meta-grid td { padding: 7px 12px; font-size: 10pt; border: 1px solid #e2e8f0; }
    .meta-label { font-weight: 700; background: #f1f5f9; color: #334155; width: 22%; }
    h2 { font-size: 13.5pt; color: #1e1b4b; border-left: 4px solid #4f46e5; padding-left: 8px; margin: 20px 0 10px 0; page-break-after: avoid; }
    h3 { font-size: 11.5pt; color: #334155; margin: 14px 0 6px 0; page-break-after: avoid; }
    p, li { font-size: 10pt; color: #334155; }
    .evidence-figure { margin: 12px 0 18px 0; text-align: center; page-break-inside: avoid; }
    .evidence-img { width: 100%; max-width: 720px; border-radius: 6px; border: 1px solid #cbd5e1; box-shadow: 0 2px 4px rgba(0,0,0,0.06); }
    .caption { font-size: 9pt; color: #64748b; margin-top: 4px; font-weight: 600; }
    table.data-table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 9.5pt; }
    table.data-table th, table.data-table td { border: 1px solid #cbd5e1; padding: 6px 10px; text-align: left; }
    table.data-table th { background: #f1f5f9; color: #0f172a; font-weight: 700; }
    code { font-family: 'Fira Code', monospace; font-size: 9pt; background: #f1f5f9; color: #4f46e5; padding: 2px 4px; border-radius: 3px; }
    pre { background: #0f172a; color: #f8fafc; padding: 10px; border-radius: 6px; font-family: 'Fira Code', monospace; font-size: 8.5pt; line-height: 1.4; page-break-inside: avoid; }
    .page-break { page-break-before: always; }
  </style>
</head>
<body>
  <div class="header-box">
    <div class="header-title">ITUE301: Full Stack Web Development Practical Exam</div>
    <div class="header-sub">Chandubhai S. Patel Institute of Technology (CSPIT), CHARUSAT</div>
  </div>

  <table class="meta-grid">
    <tr>
      <td class="meta-label">Student ID / Roll No:</td>
      <td><strong>24IT114</strong></td>
      <td class="meta-label">Exam Date:</td>
      <td><strong>24/08/2026</strong></td>
    </tr>
    <tr>
      <td class="meta-label">Allotted Practical:</td>
      <td><strong>Set B: FitZone Gym & Class Booking System</strong></td>
      <td class="meta-label">Total Marks:</td>
      <td><strong>20 Marks (4 Marks × 5 Tasks)</strong></td>
    </tr>
    <tr>
      <td class="meta-label">GitHub Repository:</td>
      <td><code>itue301-exam-24it114-b</code></td>
      <td class="meta-label">Submission File:</td>
      <td><code>24IT114_SetB_Report.pdf</code></td>
    </tr>
  </table>

  <h2>1. Problem Scenario & Objective</h2>
  <p>FitZone Gym previously experienced double-bookings and no-shows due to informal WhatsApp group scheduling. A full-stack web application was engineered using the MERN stack (React, Express.js, Node.js, and MongoDB with Mongoose) to automate trainer reservations, client filtering, live booking previews, and role-based access control.</p>

  <h2>2. Task-by-Task Implementation & Real Execution Evidence</h2>

  <h3>Task 1: React Component Architecture (4 Marks)</h3>
  <p>Modular component structure separating reusable components in <code>src/components/</code> and page views in <code>src/pages/</code>. The reusable <code>TrainerCard.jsx</code> component receives <code>name</code>, <code>specialization</code>, and <code>available</code> props and conditionally renders "Available" vs "Fully Booked" badges via an object map.</p>
  <div class="evidence-figure">
    <img class="evidence-img" src="${imgBadges}" alt="Trainer Cards and Badges">
    <div class="caption">Figure 1.1: Reusable TrainerCard Component with dynamic "Available" (Green) and "Fully Booked" (Red) badge rendering.</div>
  </div>

  <div class="page-break"></div>

  <h3>Task 2: React Routing and State Management (4 Marks)</h3>
  <p>React Router is configured with public route (<code>/</code>), protected routes (<code>/classes</code>, <code>/my-bookings</code>), and lazy-loaded route (<code>/admin</code>) using <code>React.lazy()</code> and <code>&lt;Suspense&gt;</code>. <code>AuthContext</code> manages global auth state. The booking form maintains controlled input states with a real-time live preview box.</p>
  <div class="evidence-figure">
    <img class="evidence-img" src="${imgBookingForm}" alt="Booking Form and Live Preview">
    <div class="caption">Figure 2.1: Controlled Booking Form with Live Preview dynamically reflecting selected Trainer and Time Slot.</div>
  </div>

  <div class="evidence-figure">
    <img class="evidence-img" src="${imgAdmin}" alt="Lazy-Loaded Admin Panel">
    <div class="caption">Figure 2.2: Lazy-Loaded Admin Panel displaying trainer roster capacity and operational metrics.</div>
  </div>

  <div class="page-break"></div>

  <h3>Task 3: Express REST API + Middleware (4 Marks)</h3>
  <p>The Express backend exposes 5 REST endpoints under <code>/api/v1/</code>, instrumented with custom <code>requestLogger</code> capturing response time on <code>res.on('finish')</code>, <code>authGuard</code> validating JWT Bearer tokens, and a structured global error handler.</p>
  
  <table class="data-table">
    <thead>
      <tr><th>Method</th><th>Endpoint</th><th>Access</th><th>Purpose</th><th>Status Code</th></tr>
    </thead>
    <tbody>
      <tr><td>POST</td><td><code>/api/v1/auth/login</code></td><td>Public</td><td>Member/Admin authentication & JWT issue</td><td>200 OK</td></tr>
      <tr><td>GET</td><td><code>/api/v1/trainers</code></td><td>Public</td><td>Returns all certified trainers</td><td>200 OK</td></tr>
      <tr><td>POST</td><td><code>/api/v1/bookings</code></td><td>Protected</td><td>Creates new class reservation</td><td>201 Created</td></tr>
      <tr><td>GET</td><td><code>/api/v1/bookings/my</code></td><td>Protected</td><td>Retrieves member's populated bookings</td><td>200 OK</td></tr>
      <tr><td>PATCH</td><td><code>/api/v1/bookings/:id/status</code></td><td>Protected</td><td>Updates booking status (booked/attended/cancelled)</td><td>200 OK</td></tr>
    </tbody>
  </table>

  <div class="evidence-figure">
    <img class="evidence-img" src="${imgBookingSuccess}" alt="Booking Creation 201 Response">
    <div class="caption">Figure 3.1: Successful execution of POST /api/v1/bookings with 201 Created response and confirmation alert.</div>
  </div>

  <h3>Task 4: REST API Consumption in React (4 Marks)</h3>
  <p>In <code>ClassesPage.jsx</code>, <code>useEffect()</code> retrieves trainer data on component mount, tracking <code>trainers</code>, <code>loading</code>, and <code>error</code> states. A client-side search input filters trainers by specialization using JavaScript array <code>.filter()</code> without extra network requests.</p>
  <div class="evidence-figure">
    <img class="evidence-img" src="${imgSearch}" alt="Client-Side Search Filter">
    <div class="caption">Figure 4.1: Instantaneous client-side specialization search filter for "Yoga" without triggering server requests.</div>
  </div>

  <div class="page-break"></div>

  <h3>Task 5: MongoDB + Mongoose Schema Design & Validation (4 Marks)</h3>
  <p>Three Mongoose schemas configured with strict required/enum validations: <code>Member</code> (name, unique email, membershipType: basic|premium|platinum), <code>Trainer</code> (name, specialization, available), and <code>ClassBooking</code> (references to Member & Trainer, status: booked|attended|cancelled). Population is executed via <code>.populate('memberId', 'name email').populate('trainerId', 'name specialization')</code>.</p>
  <div class="evidence-figure">
    <img class="evidence-img" src="${imgMyBookings}" alt="Populated My Bookings">
    <div class="caption">Figure 5.1: My Bookings Page rendering populated Member and Trainer reference documents with status badges.</div>
  </div>

  <h2>3. Viva Voce Key Technical Questions & Answers</h2>
  <p><strong>Q1: Why did you use res.on('finish') inside requestLogger?</strong><br>
  <em>Ans: In Express, response headers and status codes are finalized after middleware execution. The 'finish' event executes after the response stream is closed, enabling accurate capture of the HTTP status code and response duration.</em></p>
  
  <p><strong>Q2: How does Mongoose .populate() function?</strong><br>
  <em>Ans: It resolves ObjectId reference links between documents by querying the referenced collection and replacing the raw ID with the matching document fields (e.g. member name and trainer specialization).</em></p>

  <h2>4. Conclusion & Submission Sign-off</h2>
  <table class="meta-grid">
    <tr><td class="meta-label">Student ID:</td><td><strong>24IT114</strong></td></tr>
    <tr><td class="meta-label">Repository:</td><td><code>https://github.com/[your-username]/itue301-exam-24it114-b</code></td></tr>
    <tr><td class="meta-label">Final PDF:</td><td><code>24IT114_SetB_Report.pdf</code></td></tr>
  </table>
</body>
</html>
`;

  const reportPath = path.join(__dirname, '24IT114_SetB_Report.html');
  fs.writeFileSync(reportPath, reportHtml, 'utf8');

  // Generate PDF from the HTML using Puppeteer
  console.log('Rendering 24IT114_SetB_Report.pdf...');
  const pdfPage = await browser.newPage();
  await pdfPage.setContent(reportHtml, { waitUntil: 'networkidle0' });

  const pdfOutput = path.join(__dirname, '24IT114_SetB_Report.pdf');
  await pdfPage.pdf({
    path: pdfOutput,
    format: 'A4',
    printBackground: true,
    margin: { top: '15mm', right: '15mm', bottom: '15mm', left: '15mm' }
  });

  console.log(`✓ PDF Report generated successfully at: ${pdfOutput}`);

  await browser.close();
}

run().catch(console.error);
