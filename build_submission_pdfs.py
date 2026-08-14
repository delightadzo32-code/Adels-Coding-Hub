from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table, TableStyle,
    PageBreak, KeepTogether, HRFlowable
)

OUT = Path("output/pdf")
OUT.mkdir(parents=True, exist_ok=True)

NAVY = colors.HexColor("#17324D")
BLUE = colors.HexColor("#276FBF")
TEAL = colors.HexColor("#188977")
PALE = colors.HexColor("#EAF2F8")
LIGHT = colors.HexColor("#F4F6F7")
INK = colors.HexColor("#202A33")
MUTED = colors.HexColor("#5D6D7E")
WHITE = colors.white

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="CoverTitle", parent=styles["Title"], fontName="Helvetica-Bold", fontSize=25, leading=30, textColor=NAVY, alignment=TA_CENTER, spaceAfter=12))
styles.add(ParagraphStyle(name="CoverSub", parent=styles["Normal"], fontName="Helvetica", fontSize=12, leading=17, textColor=MUTED, alignment=TA_CENTER))
styles.add(ParagraphStyle(name="H1x", parent=styles["Heading1"], fontName="Helvetica-Bold", fontSize=17, leading=21, textColor=NAVY, spaceBefore=8, spaceAfter=9))
styles.add(ParagraphStyle(name="H2x", parent=styles["Heading2"], fontName="Helvetica-Bold", fontSize=12, leading=15, textColor=BLUE, spaceBefore=8, spaceAfter=5))
styles.add(ParagraphStyle(name="Bodyx", parent=styles["BodyText"], fontName="Helvetica", fontSize=9.2, leading=13.2, textColor=INK, spaceAfter=6))
styles.add(ParagraphStyle(name="Smallx", parent=styles["BodyText"], fontName="Helvetica", fontSize=7.7, leading=10.2, textColor=INK))
styles.add(ParagraphStyle(name="TableHead", parent=styles["Smallx"], fontName="Helvetica-Bold", textColor=WHITE))
styles.add(ParagraphStyle(name="Callout", parent=styles["BodyText"], fontName="Helvetica-Bold", fontSize=9.2, leading=13, textColor=NAVY, backColor=PALE, borderPadding=8, borderColor=colors.HexColor("#C9DCEB"), borderWidth=0.5, spaceBefore=4, spaceAfter=8))
styles.add(ParagraphStyle(name="Bulletx", parent=styles["BodyText"], fontName="Helvetica", fontSize=9.1, leading=13, leftIndent=14, firstLineIndent=-8, bulletIndent=4, textColor=INK, spaceAfter=3))


def footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor("#D5D8DC"))
    canvas.line(18 * mm, 15 * mm, 192 * mm, 15 * mm)
    canvas.setFont("Helvetica", 7.5)
    canvas.setFillColor(MUTED)
    canvas.drawString(18 * mm, 10 * mm, "Adels Coding Hub | CSCD 602 Advanced Software Engineering")
    canvas.drawRightString(192 * mm, 10 * mm, f"Page {doc.page}")
    canvas.restoreState()


def document(path, title):
    doc = BaseDocTemplate(str(path), pagesize=A4, rightMargin=18*mm, leftMargin=18*mm, topMargin=18*mm, bottomMargin=20*mm, title=title, author="[Student Name]")
    frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="normal")
    doc.addPageTemplates([PageTemplate(id="main", frames=frame, onPage=footer)])
    return doc


def cover(doc_title, subtitle):
    return [
        Spacer(1, 27*mm),
        Paragraph("UNIVERSITY OF GHANA", styles["CoverSub"]),
        Spacer(1, 4*mm),
        HRFlowable(width="58%", thickness=2, color=TEAL, hAlign="CENTER"),
        Spacer(1, 15*mm),
        Paragraph("ADELS CODING HUB", styles["CoverTitle"]),
        Paragraph(doc_title, styles["CoverTitle"]),
        Spacer(1, 6*mm),
        Paragraph(subtitle, styles["CoverSub"]),
        Spacer(1, 28*mm),
        meta_table([
            ["Course", "CSCD 602 - Advanced Software Engineering"],
            ["Assessment", "Individual Project-Based Examination"],
            ["Student Name", "[INSERT STUDENT NAME]"],
            ["Student ID", "[INSERT STUDENT ID]"],
            ["Examination Period", "48 Hours"],
            ["Date", "[INSERT SUBMISSION DATE]"],
        ]),
        Spacer(1, 16*mm),
        Paragraph("Full-stack web application: Next.js, TypeScript and MongoDB", styles["CoverSub"]),
        PageBreak(),
    ]


def meta_table(rows):
    t = Table(rows, colWidths=[42*mm, 105*mm], hAlign="CENTER")
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (0,-1), PALE), ("TEXTCOLOR", (0,0), (0,-1), NAVY),
        ("FONTNAME", (0,0), (0,-1), "Helvetica-Bold"), ("FONTNAME", (1,0), (1,-1), "Helvetica"),
        ("FONTSIZE", (0,0), (-1,-1), 9), ("LEADING", (0,0), (-1,-1), 12),
        ("GRID", (0,0), (-1,-1), 0.4, colors.HexColor("#CBD5DF")),
        ("VALIGN", (0,0), (-1,-1), "MIDDLE"), ("LEFTPADDING", (0,0), (-1,-1), 7),
        ("RIGHTPADDING", (0,0), (-1,-1), 7), ("TOPPADDING", (0,0), (-1,-1), 7), ("BOTTOMPADDING", (0,0), (-1,-1), 7),
    ]))
    return t


def heading(text, level=1):
    return Paragraph(text, styles["H1x" if level == 1 else "H2x"])


def body(text):
    return Paragraph(text, styles["Bodyx"])


def bullets(items):
    return [Paragraph(f"• {x}", styles["Bulletx"]) for x in items]


def table(headers, rows, widths=None, font=7.5):
    data = [[Paragraph(str(c), styles["TableHead"]) for c in headers]] + [[Paragraph(str(c), styles["Smallx"]) for c in row] for row in rows]
    t = Table(data, colWidths=widths, repeatRows=1, hAlign="LEFT")
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), NAVY), ("TEXTCOLOR", (0,0), (-1,0), WHITE),
        ("FONTNAME", (0,0), (-1,0), "Helvetica-Bold"), ("FONTSIZE", (0,0), (-1,-1), font),
        ("GRID", (0,0), (-1,-1), 0.35, colors.HexColor("#C8D0D8")),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [WHITE, LIGHT]),
        ("VALIGN", (0,0), (-1,-1), "TOP"), ("LEFTPADDING", (0,0), (-1,-1), 5),
        ("RIGHTPADDING", (0,0), (-1,-1), 5), ("TOPPADDING", (0,0), (-1,-1), 5), ("BOTTOMPADDING", (0,0), (-1,-1), 5),
    ]))
    return t


def toc_note():
    return Paragraph("Document control: Replace all square-bracketed placeholders before submission. Update test results after executing the final build and verify every production URL and credential.", styles["Callout"])


def build_project_documentation():
    story = cover("PROJECT DOCUMENTATION", "Subscription-based coding training management for learners aged 8-15")
    story += [heading("Executive Summary"), body("Adels Coding Hub is a responsive web application through which parents can register learners aged 8-15, compare age-appropriate coding courses, choose online or in-person delivery, submit a subscription, and track payment status. Administrators manage courses, offerings, schedules, learners, subscriptions and payment verification. The examination version is deliberately scoped as a training enrolment and subscription system, not a complete learning management platform."), toc_note()]
    story += [heading("1. Problem Statement"), body("Ghana's basic-school curriculum increasingly emphasises computational thinking, yet many learners have limited access to structured, age-appropriate programming instruction beyond the classroom. Parents need a trusted way to understand course outcomes, compare delivery modes and prices, enrol a child and monitor subscription status. Training providers likewise require one place to manage courses, schedules, enrolments and payments.")]
    story += [heading("2. Aim and Objectives"), body("The aim is to develop and deploy a secure full-stack web application that connects parents and learners to structured coding programmes while providing administrative control over the training operation."), *bullets([
        "Publish age-appropriate Scratch, Blockly, Code.org, HTML/CSS and C++ learning tracks.",
        "Allow parents to create accounts and manage one or more learner profiles.",
        "Provide configurable online and in-person prices, durations and schedules.",
        "Enable course subscription and manual payment-reference submission.",
        "Give administrators dashboards for courses, learners, subscriptions and payment verification.",
        "Deploy a responsive, authenticated and testable application using Next.js and MongoDB."
    ])]
    story += [heading("3. Stakeholders"), table(["Stakeholder", "Need", "System value"], [
        ["Administrator", "Operational control", "Manage courses, schedules, subscriptions, payments and reports"],
        ["Parent/Guardian", "Clear choices and oversight", "Register learners, compare options, subscribe and track status"],
        ["Learner (8-15)", "Suitable coding instruction", "Receives placement in an age-appropriate programme"],
        ["Instructor", "Reliable class list and timetable", "Uses confirmed enrolment and offering information"],
        ["Examiner", "Evidence of lifecycle discipline", "Reviews deployed app, repository and documentation"],
    ], [29*mm, 52*mm, 83*mm])]
    story += [heading("4. Scope and Priorities"), table(["Priority", "Included in 48-hour MVP", "Deferred"], [
        ["Must", "Authentication, learner profiles, course catalogue, offerings, subscriptions, payment references, admin controls", "-"],
        ["Should", "Dashboard summaries, age validation, class capacity, responsive UI", "Advanced analytics"],
        ["Could", "Email confirmation, export", "Only if time remains"],
        ["Won't now", "-", "Video lessons, quizzes, certificates, attendance, instructor portal, recurring gateway billing"],
    ], [24*mm, 72*mm, 68*mm])]
    story += [heading("5. Product Overview"), body("A parent visits the public catalogue, creates an account, adds a learner, selects a published course and chooses an offering. The system validates age and capacity, calculates the monthly price, and creates a pending subscription. The parent submits a Mobile Money transaction reference. An administrator verifies the record and activates the subscription."), table(["Course track", "Age", "Example learning outcomes"], [
        ["Scratch", "8-12", "Create stories, animations and simple games using events, loops and variables"],
        ["Blockly", "8-12", "Apply sequencing, conditions, loops and decomposition visually"],
        ["Code.org", "8-13", "Develop computational thinking and problem-solving through guided activities"],
        ["HTML and CSS", "11-15", "Create and style accessible, responsive web pages"],
        ["C++ Fundamentals", "13-15", "Write console programs using variables, decisions, loops and functions"],
    ], [35*mm, 20*mm, 109*mm])]
    story += [heading("6. Pricing and Delivery Model"), table(["Mode", "Monthly price", "Frequency", "Session", "Example duration"], [
        ["Online", "GHS 300", "2 times/week", "2 hours", "3 months"],
        ["In-person", "GHS 500", "2 times/week", "2 hours", "3 months"],
    ], [30*mm, 31*mm, 33*mm, 30*mm, 40*mm]), body("Prices, duration, meeting days, start time, capacity and location/meeting details are stored per course offering and can be changed by an administrator. A three-month course at two two-hour sessions weekly represents approximately 48 contact hours.")]
    story += [heading("7. Effort Estimation"), body("Story-point estimation is used because this is a one-person, fixed-time examination with a short backlog. For planning, one point is treated as approximately one focused person-hour. Estimates include implementation and immediate verification. A six-hour reserve is protected for final documentation, packaging and submission."), table(["Work item", "Points", "Hours", "Planned window"], [
        ["Requirements, scope and estimation", "6", "6", "Hours 1-6"],
        ["Architecture, data and interface design", "6", "6", "Hours 7-12"],
        ["Project setup, database and authentication", "6", "6", "Hours 13-18"],
        ["Course and offering management", "6", "6", "Hours 19-24"],
        ["Learners, catalogue and subscriptions", "5", "5", "Hours 25-29"],
        ["Payments and dashboard", "3", "3", "Hours 30-32"],
        ["Testing, fixes and refinement", "6", "6", "Hours 33-38"],
        ["Deployment and production verification", "4", "4", "Hours 39-42"],
        ["Documentation, packaging and submission", "6", "6", "Hours 43-48"],
        ["TOTAL", "48", "48", "48-hour examination"],
    ], [68*mm, 18*mm, 18*mm, 60*mm])]
    story += [heading("8. Analysis and Design"), heading("8.1 Architecture", 2), body("The application uses the Next.js App Router. React server and client components provide the interface; Route Handlers or Server Actions implement application operations; Zod validates external input; Auth.js or signed sessions provide authentication; Mongoose maps domain models to MongoDB Atlas; and Vercel hosts the application."), table(["Layer", "Responsibility", "Key controls"], [
        ["Presentation", "Public catalogue, parent portal, admin portal", "Responsive layout, accessible forms, feedback states"],
        ["Application", "Use cases and business rules", "Age, ownership, duplicate subscription and capacity checks"],
        ["Security", "Authentication and authorisation", "Password hashing, protected routes, role and ownership checks"],
        ["Persistence", "MongoDB data access through Mongoose", "Schema validation, indexes and timestamps"],
        ["Infrastructure", "Vercel, MongoDB Atlas, optional image service", "Environment variables and production monitoring"],
    ], [35*mm, 65*mm, 64*mm]), heading("8.2 Core Data Model", 2), table(["Collection", "Important fields", "Relationship"], [
        ["User", "name, email, phone, passwordHash, role", "Parent owns learners and subscriptions; admin verifies payments"],
        ["Learner", "parentId, name, dateOfBirth, school, experience", "Belongs to one parent"],
        ["Course", "title, description, age range, outcomes, status", "Has many offerings"],
        ["CourseOffering", "courseId, mode, price, schedule, capacity", "Receives subscriptions"],
        ["Subscription", "parentId, learnerId, offeringId, price, status", "Has payment records"],
        ["Payment", "subscriptionId, amount, reference, billingMonth, status", "Verified by an administrator"],
    ], [31*mm, 70*mm, 63*mm])]
    story += [heading("9. Implementation Plan"), table(["Module", "Key behaviour", "Acceptance evidence"], [
        ["Authentication", "Register, sign in, sign out, protect routes", "Roles cannot cross portal boundaries"],
        ["Courses", "Admin CRUD and publish/unpublish", "Only published courses appear publicly"],
        ["Learners", "Parent CRUD with ownership checks", "A parent sees only their own learners"],
        ["Subscriptions", "Select learner and offering; validate eligibility", "Correct price and pending status stored"],
        ["Payments", "Submit reference; admin approve/reject", "Approval activates eligible subscription"],
        ["Dashboard", "Counts, pending work and recent activity", "Values match stored records"],
    ], [34*mm, 68*mm, 62*mm]), body("Implementation order follows dependency risk: environment and database, authentication, domain models, admin course configuration, parent workflow, payment verification, dashboard, then production hardening. Each feature is committed separately to preserve traceability.")]
    story += [heading("10. Testing Strategy"), body("Quality assurance combines unit tests for validation and business rules, integration tests for server/database behaviour, end-to-end system tests for critical workflows, responsive and accessibility checks, and user acceptance testing from parent and administrator perspectives. The separate Testing Report contains executable cases and result fields."), *bullets(["Highest-risk paths: authorisation, ownership, price integrity and payment activation.", "Regression run after critical fixes and again against the deployed application.", "No failed critical or high-severity test may remain at submission."])]
    story += [heading("11. Deployment"), body("Target deployment is Vercel with MongoDB Atlas. Secrets such as the database URI and authentication secret are configured as environment variables and must not be committed. Production verification covers sign-in, catalogue visibility, database writes, protected admin routes, subscription creation and payment approval."), table(["Deployment item", "Value/status"], [
        ["Live application", "[INSERT VERCEL URL]"], ["Admin portal", "[INSERT ADMIN URL]"], ["Repository", "[INSERT GITHUB URL]"], ["Database", "MongoDB Atlas - production connection verified: [YES/NO]"], ["Final smoke test", "[INSERT DATE/TIME AND RESULT]"],
    ], [48*mm, 116*mm])]
    story += [heading("12. Maintenance and Future Evolution"), table(["Type", "Examples", "Cadence/trigger"], [
        ["Corrective", "Resolve defects, failed workflows and inaccurate calculations", "Severity-based; critical immediately"],
        ["Adaptive", "Update for Next.js, MongoDB, browser and hosting changes", "Monthly review and upgrade windows"],
        ["Perfective", "Improve usability, reports, performance and parent experience", "Prioritised from analytics and feedback"],
        ["Preventive", "Refactor, expand tests, rotate secrets and update dependencies", "Each release; security review monthly"],
    ], [29*mm, 85*mm, 50*mm]), body("Planned evolution includes payment-gateway integration, automated renewals, learner and instructor portals, attendance, lesson materials, progress tracking, certificates, reminders, sibling discounts and support for multiple training centres. Debt repayment is prioritised by security, data integrity and operational impact.")]
    story += [heading("13. Limitations"), *bullets(["The MVP records payment references but does not automatically settle Mobile Money or card transactions.", "Learners and instructors do not have separate accounts in the examination version.", "Course content delivery, video conferencing, attendance and certification are outside the MVP.", "Initial reporting is operational rather than analytical, and scale testing is limited by examination time."])]
    story += [heading("14. Conclusion"), body("Adels Coding Hub is scoped to demonstrate a complete software engineering lifecycle within 48 hours. The selected features form a coherent, deployable business workflow while leaving more complex learning-management capabilities for controlled future evolution.")]
    story += [heading("15. References"), *bullets(["University of Ghana. CSCD 602 Advanced Software Engineering Individual Project-Based Examination, 2025/2026.", "Next.js documentation. https://nextjs.org/docs", "MongoDB documentation. https://www.mongodb.com/docs/", "Mongoose documentation. https://mongoosejs.com/docs/", "OWASP Foundation. OWASP Top 10. https://owasp.org/www-project-top-ten/"])]
    document(OUT/"Project_Documentation.pdf", "Adels Coding Hub Project Documentation").build(story)


def build_srs():
    story = cover("SOFTWARE REQUIREMENTS SPECIFICATION", "Version 1.0 | Adels Coding Hub")
    story += [heading("Document Purpose"), body("This SRS defines the functional, data, interface and quality requirements for the 48-hour examination release. The keywords MUST, SHOULD and MAY indicate mandatory, high-value and optional requirements respectively."), toc_note()]
    story += [heading("1. Product Scope"), body("The product is a web-based catalogue, learner registration, subscription and administration system for coding training. It supports online and in-person offerings for learners aged 8-15. It does not deliver lessons or process automatic recurring payments in version 1.0.")]
    story += [heading("2. Users and Permissions"), table(["Role", "Permitted actions", "Restrictions"], [
        ["Visitor", "View published courses, prices and outcomes; register or sign in", "Cannot create learners or subscriptions"],
        ["Parent", "Manage own profile and learners; subscribe; submit payment references", "Cannot see other families or admin functions"],
        ["Administrator", "Manage courses, offerings, subscriptions, users and payments", "Administrative actions require authenticated admin role"],
    ], [30*mm, 79*mm, 55*mm])]
    functional = [
        ["FR-01", "MUST", "The system shall register a parent using name, email, phone and password."],
        ["FR-02", "MUST", "The system shall authenticate users and establish a secure session."],
        ["FR-03", "MUST", "The system shall enforce parent and administrator roles on protected operations."],
        ["FR-04", "MUST", "An administrator shall create, edit, publish, unpublish and archive courses."],
        ["FR-05", "MUST", "A course shall include title, description, age range, level, prerequisites and learning outcomes."],
        ["FR-06", "MUST", "An administrator shall configure online and in-person offerings independently."],
        ["FR-07", "MUST", "An offering shall store price, duration, frequency, session hours, schedule and capacity."],
        ["FR-08", "MUST", "Visitors and parents shall view only published and active course offerings."],
        ["FR-09", "MUST", "A parent shall create, view, edit and archive learner profiles owned by that parent."],
        ["FR-10", "MUST", "The system shall validate learner eligibility against the course age range."],
        ["FR-11", "MUST", "A parent shall subscribe an eligible learner to an active offering."],
        ["FR-12", "MUST", "The system shall prevent duplicate active subscriptions for the same learner and offering."],
        ["FR-13", "MUST", "The subscription shall preserve the price agreed at creation time."],
        ["FR-14", "MUST", "A parent shall submit a payment method, amount, billing month and transaction reference."],
        ["FR-15", "MUST", "An administrator shall approve or reject a submitted payment with an audit timestamp."],
        ["FR-16", "MUST", "Approval of a valid initial payment shall activate the corresponding subscription."],
        ["FR-17", "SHOULD", "Dashboards shall show relevant counts, statuses and recent activity."],
        ["FR-18", "SHOULD", "The system shall enforce offering capacity when a subscription is activated."],
        ["FR-19", "SHOULD", "A parent shall cancel a subscription that has not been activated."],
        ["FR-20", "MAY", "The system may send confirmation notifications when subscription status changes."],
    ]
    story += [heading("3. Functional Requirements"), table(["ID", "Priority", "Requirement"], functional, [19*mm, 22*mm, 123*mm])]
    story += [heading("4. Business Rules"), table(["ID", "Rule"], [
        ["BR-01", "Learner age is calculated from date of birth at subscription time; eligible age is inclusive."],
        ["BR-02", "Online and in-person prices default to GHS 300 and GHS 500 monthly respectively but remain configurable."],
        ["BR-03", "The baseline schedule is two sessions weekly and two hours per session; administrators may configure it."],
        ["BR-04", "A payment reference must be unique enough for administrative verification and cannot be blank."],
        ["BR-05", "Only an administrator may publish a course or approve/reject a payment."],
        ["BR-06", "A parent may access only learners, subscriptions and payments linked to their own user ID."],
        ["BR-07", "C++ is initially recommended for ages 13-15; course configuration remains authoritative."],
        ["BR-08", "Archived records remain available for audit but cannot receive new subscriptions."],
    ], [22*mm, 142*mm])]
    story += [heading("5. Non-Functional Requirements"), table(["ID", "Category", "Requirement / measure"], [
        ["NFR-01", "Security", "Passwords shall be salted and hashed; secrets shall be stored in environment variables."],
        ["NFR-02", "Authorisation", "Every protected server operation shall verify role and, for parents, resource ownership."],
        ["NFR-03", "Validation", "Client and server shall validate required data; server validation is authoritative."],
        ["NFR-04", "Performance", "Normal catalogue and dashboard requests should respond within 3 seconds under examination load."],
        ["NFR-05", "Usability", "A parent should complete learner creation and subscription without training in under 5 minutes."],
        ["NFR-06", "Accessibility", "Forms shall have labels, keyboard access, visible focus and understandable errors."],
        ["NFR-07", "Compatibility", "The interface shall support current Chrome, Edge, Safari and responsive widths from 360 px."],
        ["NFR-08", "Reliability", "Failed writes shall show an error and shall not leave partial subscription/payment state."],
        ["NFR-09", "Maintainability", "TypeScript, modular services, schema validation and documented environment setup shall be used."],
        ["NFR-10", "Privacy", "Personal learner data shall not be exposed in public responses or logs."],
        ["NFR-11", "Availability", "The deployed application shall remain accessible to the examiner during grading."],
        ["NFR-12", "Auditability", "Payment verification shall record status, administrator and timestamp."],
    ], [19*mm, 30*mm, 115*mm])]
    story += [heading("6. External Interface Requirements"), *bullets([
        "Public UI: course cards and detail pages showing age range, outcomes, duration, mode, schedule and price.",
        "Parent UI: dashboard, learner form, subscription checkout, subscriptions and payment history.",
        "Admin UI: summary dashboard and management tables/forms for courses, offerings, subscriptions and payments.",
        "Database interface: MongoDB Atlas through Mongoose using a server-only connection string.",
        "Hosting interface: Vercel deployment with environment variables and production build checks."
    ])]
    story += [heading("7. Data Requirements"), table(["Entity", "Required data", "Key constraints"], [
        ["User", "name, email, phone, passwordHash, role", "Unique normalised email; role enum"],
        ["Learner", "parentId, name, dateOfBirth", "Parent ownership; valid past date"],
        ["Course", "title, slug, description, age range, outcomes, status", "Unique slug; minAge <= maxAge"],
        ["Offering", "courseId, mode, price, duration, sessions, hours, capacity", "Positive price/capacity; active course"],
        ["Subscription", "parentId, learnerId, offeringId, agreed price, status", "Ownership and duplicate-active guard"],
        ["Payment", "subscriptionId, amount, reference, month, status", "Positive amount; verification audit fields"],
    ], [28*mm, 75*mm, 61*mm])]
    story += [heading("8. Use Cases"), table(["Use case", "Actor", "Precondition", "Success outcome"], [
        ["UC-01 Register parent", "Visitor", "Email not registered", "Parent account and session created"],
        ["UC-02 Add learner", "Parent", "Authenticated", "Owned learner profile stored"],
        ["UC-03 Publish course", "Admin", "Valid course/offering", "Course appears in public catalogue"],
        ["UC-04 Subscribe learner", "Parent", "Eligible learner and active offering", "Pending subscription created at agreed price"],
        ["UC-05 Submit payment", "Parent", "Pending subscription", "Payment enters submitted state"],
        ["UC-06 Verify payment", "Admin", "Submitted payment", "Payment approved/rejected; subscription updated"],
    ], [35*mm, 25*mm, 51*mm, 53*mm])]
    story += [heading("9. Assumptions, Constraints and Acceptance"), *bullets([
        "The project is implemented by one student within 48 hours using Next.js, TypeScript and MongoDB.",
        "Internet access and external hosting availability are assumed for deployment and grading.",
        "Payment verification is manual in version 1.0; no claim of automatic financial settlement is made.",
        "The release is accepted when all MUST requirements are implemented, critical tests pass, production access works, and examiner credentials are verified.",
        "Any SHOULD requirement not completed is documented as limitation or technical debt rather than represented as complete."
    ])]
    document(OUT/"SRS.pdf", "Adels Coding Hub SRS").build(story)


def build_testing():
    story = cover("TESTING REPORT", "Planned and executable quality assurance evidence | Version 1.0")
    story += [heading("Test Status Notice"), Paragraph("This report is prepared before final implementation. Rows marked NOT RUN must be updated with actual evidence during the examination. Do not submit planned results as executed results.", styles["Callout"]), heading("1. Strategy"), body("Testing is risk-based. Authentication, resource ownership, price integrity and payment activation receive the strongest coverage because failure could expose personal data or create incorrect financial records. Unit, integration, system and user acceptance testing are combined with production smoke tests.")]
    story += [heading("2. Environment"), table(["Item", "Planned value / final evidence"], [
        ["Local runtime", "Next.js [VERSION], Node.js [VERSION]"], ["Database", "MongoDB test database [NAME]"], ["Browsers", "Chrome [VERSION], Safari [VERSION], mobile viewport 390x844"], ["Production", "[VERCEL URL]"], ["Test date/time", "[INSERT]"], ["Tester", "[STUDENT NAME]"],
    ], [44*mm, 120*mm])]
    cases = [
        ["T-01", "Functional", "Register valid parent", "New email and valid form", "Account created and parent signed in", "[NOT RUN]", "[ ]"],
        ["T-02", "Validation", "Register duplicate email", "Existing email", "Request rejected with clear message", "[NOT RUN]", "[ ]"],
        ["T-03", "Security", "Access admin URL as parent", "Authenticated parent", "403/redirect; no admin data exposed", "[NOT RUN]", "[ ]"],
        ["T-04", "Functional", "Admin creates and publishes course", "Valid course and offering", "Course appears publicly", "[NOT RUN]", "[ ]"],
        ["T-05", "Functional", "Unpublished course visibility", "Draft course", "Course hidden from public catalogue", "[NOT RUN]", "[ ]"],
        ["T-06", "Functional", "Parent adds learner", "Valid learner details", "Learner stored under parent", "[NOT RUN]", "[ ]"],
        ["T-07", "Security", "Read another parent's learner", "Known foreign ID", "Request denied; no data returned", "[NOT RUN]", "[ ]"],
        ["T-08", "Business", "Subscribe eligible learner", "Age in course range", "Pending subscription at correct price", "[NOT RUN]", "[ ]"],
        ["T-09", "Business", "Subscribe ineligible learner", "Age outside range", "Subscription rejected with reason", "[NOT RUN]", "[ ]"],
        ["T-10", "Business", "Duplicate active subscription", "Existing active record", "Second record prevented", "[NOT RUN]", "[ ]"],
        ["T-11", "Pricing", "Switch delivery mode", "Online/in-person offerings", "GHS 300/GHS 500 shown and stored", "[NOT RUN]", "[ ]"],
        ["T-12", "Validation", "Submit blank payment reference", "Empty reference", "Submission rejected", "[NOT RUN]", "[ ]"],
        ["T-13", "Integration", "Approve submitted payment", "Admin and submitted payment", "Payment approved; subscription active", "[NOT RUN]", "[ ]"],
        ["T-14", "Security", "Parent attempts payment approval", "Parent session", "Operation denied", "[NOT RUN]", "[ ]"],
        ["T-15", "Capacity", "Activate full offering", "Capacity already reached", "Activation prevented or flagged", "[NOT RUN]", "[ ]"],
        ["T-16", "System", "Parent end-to-end journey", "Published course", "Register through payment submission succeeds", "[NOT RUN]", "[ ]"],
        ["T-17", "System", "Admin end-to-end journey", "Admin account", "Course setup and payment verification succeed", "[NOT RUN]", "[ ]"],
        ["T-18", "Usability", "Complete subscription without help", "First-time parent", "Completed within 5 minutes", "[NOT RUN]", "[ ]"],
        ["T-19", "Responsive", "Use at 390 px width", "Mobile browser", "No overlap, clipping or horizontal scroll", "[NOT RUN]", "[ ]"],
        ["T-20", "Production", "Live smoke test", "Production URLs and accounts", "Critical flows and database writes work", "[NOT RUN]", "[ ]"],
    ]
    story += [heading("3. Test Cases"), table(["ID", "Type", "Test", "Input/precondition", "Expected", "Actual", "P/F"], cases, [12*mm, 18*mm, 28*mm, 32*mm, 39*mm, 24*mm, 11*mm], font=6.7)]
    story += [heading("4. Unit and Integration Coverage"), table(["Area", "Unit checks", "Integration checks"], [
        ["Authentication", "Email/password validation, role guards", "Session creation and protected route behaviour"],
        ["Learner", "Date/age calculations", "Ownership enforced in database queries"],
        ["Course", "Age range, price and capacity schemas", "Publish and catalogue filtering"],
        ["Subscription", "Eligibility, duplicates, agreed-price logic", "Atomic subscription creation"],
        ["Payment", "Status transition rules", "Approval updates payment and subscription consistently"],
    ], [32*mm, 65*mm, 67*mm])]
    story += [heading("5. Defect Log"), table(["Defect", "Severity", "Observed behaviour", "Root cause", "Corrective action", "Retest"], [
        ["D-001", "[ ]", "[Describe]", "[Describe]", "[Describe commit/fix]", "[Pass/Fail]"],
        ["D-002", "[ ]", "[Describe]", "[Describe]", "[Describe commit/fix]", "[Pass/Fail]"],
        ["D-003", "[ ]", "[Describe]", "[Describe]", "[Describe commit/fix]", "[Pass/Fail]"],
    ], [18*mm, 18*mm, 35*mm, 31*mm, 42*mm, 20*mm])]
    story += [heading("6. Exit Criteria"), *bullets(["All MUST requirements have at least one executed test.", "All critical and high-severity tests pass locally and on production.", "No unresolved defect permits unauthorised access, incorrect price storage or invalid payment activation.", "The production application, admin route, credentials and database connection are verified.", "Actual outcomes, screenshots or command output references, defect fixes and retests are recorded."])]
    story += [heading("7. Final Test Summary"), table(["Metric", "Final value"], [["Executed", "[ ]"], ["Passed", "[ ]"], ["Failed", "[ ]"], ["Blocked", "[ ]"], ["Pass rate", "[ ]%"], ["Open critical/high defects", "[ ]"], ["Release recommendation", "[GO / NO-GO with reason]"]], [65*mm, 99*mm])]
    document(OUT/"Testing_Report.pdf", "Adels Coding Hub Testing Report").build(story)


def build_debt():
    story = cover("TECHNICAL DEBT PLAN", "Identification, prioritisation and repayment strategy | Version 1.0")
    story += [heading("1. Approach"), body("Technical debt is recorded as an explicit engineering decision, not hidden incomplete work. Priority is based on security, data integrity, operational disruption and cost of delay. Critical debt must be resolved before submission; high debt enters the first post-examination release; medium and low debt are scheduled against product value."), toc_note()]
    debt_rows = [
        ["TD-01", "Manual payment verification", "48-hour scope avoids gateway integration", "Slower activation and human error", "Medium", "Temporary", "Integrate Paystack/Mobile Money webhook and reconciliation", "Release 1.1"],
        ["TD-02", "Limited automated end-to-end coverage", "Time required for feature delivery", "Regression risk in parent/admin journeys", "High", "Scheduled", "Automate critical Playwright paths and CI run", "Week 1"],
        ["TD-03", "Basic role model", "Only parent and admin required", "Cannot delegate to instructors", "Low", "Acceptable", "Introduce permissions and instructor role", "Release 1.2"],
        ["TD-04", "No transaction boundary across payment activation", "Simplified data operations", "Payment/subscription statuses could diverge", "High", "Scheduled", "Use MongoDB transaction/idempotent service and recovery job", "Week 1"],
        ["TD-05", "Minimal audit logging", "MVP records only payment verifier", "Harder incident investigation", "High", "Scheduled", "Add immutable audit events for admin changes", "Week 2"],
        ["TD-06", "No rate limiting", "Infrastructure hardening deferred", "Login and forms vulnerable to abuse", "Critical", "Immediate", "Add rate limits to auth and write endpoints before release", "Before submission"],
        ["TD-07", "Operational reports only", "Core workflows prioritised", "Limited planning insight", "Medium", "Acceptable", "Add revenue, conversion, capacity and retention reports", "Release 1.2"],
        ["TD-08", "No automated notifications", "External service integration deferred", "Parents may miss status changes", "Medium", "Scheduled", "Queue email/SMS notifications with retry", "Release 1.1"],
        ["TD-09", "Single monthly billing model", "Pricing simplified for MVP", "Cannot support term, bundle or discount plans", "Medium", "Acceptable", "Model price plans and billing intervals", "Release 1.2"],
        ["TD-10", "Limited accessibility audit", "Manual checks within fixed time", "Barriers may remain", "High", "Scheduled", "Run automated and keyboard/screen-reader audit", "Week 1"],
        ["TD-11", "Dependency versions not yet automated", "Initial setup focus", "Security and compatibility drift", "Medium", "Scheduled", "Enable update alerts, monthly upgrades and lockfile review", "Week 2"],
        ["TD-12", "No backup restore rehearsal", "Managed database assumed", "Recovery capability unproven", "High", "Scheduled", "Configure backup policy and perform restore test", "Week 2"],
    ]
    story += [heading("2. Debt Register"), table(["ID", "Debt", "Cause", "Impact", "Priority", "Class", "Resolution", "Target"], debt_rows, [12*mm, 26*mm, 26*mm, 26*mm, 16*mm, 18*mm, 29*mm, 16*mm], font=6.25)]
    story += [heading("3. Immediate Release Gate"), Paragraph("TD-06 is release-blocking. Authentication and high-risk write routes must have practical abuse protection before public deployment. Any discovered authorisation, password-storage, secret-exposure or price-integrity weakness is also critical and must be corrected before submission, regardless of schedule.", styles["Callout"])]
    story += [heading("4. Repayment Roadmap"), table(["Window", "Debt addressed", "Deliverable", "Completion evidence"], [
        ["Before submission", "TD-06 and any critical defects", "Rate limits, security review, clean production smoke test", "Passing security cases and deployment log"],
        ["Week 1", "TD-02, TD-04, TD-10", "CI end-to-end tests, consistent status updates, accessibility fixes", "CI report and accessibility checklist"],
        ["Week 2", "TD-05, TD-11, TD-12", "Audit trail, dependency policy, tested backup restore", "Audit records, update report, restore evidence"],
        ["Release 1.1", "TD-01, TD-08", "Gateway payment and reliable notifications", "Sandbox/live payment tests and delivery logs"],
        ["Release 1.2", "TD-03, TD-07, TD-09", "Instructor permissions, analytics and flexible plans", "Acceptance tests and updated SRS"],
    ], [29*mm, 31*mm, 64*mm, 40*mm])]
    story += [heading("5. Governance"), *bullets([
        "Review the debt register at the start and end of every development iteration.",
        "Link each repayment item to an issue, owner, target release and acceptance test.",
        "Do not close debt because a workaround exists; close it only when the stated resolution evidence is present.",
        "Measure open debt by priority, age, escaped defects and time spent on workarounds.",
        "Re-estimate deferred product features separately so they are not incorrectly labelled as technical debt."
    ])]
    story += [heading("6. Maintenance Alignment"), table(["Maintenance type", "Debt relationship"], [
        ["Corrective", "Fix defects and inconsistent states exposed by tests or production use"],
        ["Adaptive", "Update Next.js, MongoDB, authentication and hosting integrations"],
        ["Perfective", "Improve reporting, notifications, flexible pricing and user journeys"],
        ["Preventive", "Increase tests, auditability, backups, dependency hygiene and refactoring"],
    ], [42*mm, 122*mm])]
    story += [heading("7. Review Record"), table(["Review date", "Reviewer", "Changes to priority/status", "Next review"], [["[INSERT]", "[STUDENT NAME]", "[INSERT]", "[INSERT]"]], [30*mm, 40*mm, 64*mm, 30*mm])]
    document(OUT/"Technical_Debt_Plan.pdf", "Adels Coding Hub Technical Debt Plan").build(story)


def build_manual():
    story = cover("USER MANUAL", "Parent and administrator guide | Version 1.0")
    story += [heading("Before You Begin"), body("Use a current web browser and a reliable internet connection. Replace the URLs below after deployment. Parents must use their own account. Administrative credentials are for authorised staff and the examiner only."), table(["Access", "Address"], [["Application", "[INSERT LIVE APPLICATION URL]"], ["Administrator portal", "[INSERT ADMIN URL]"], ["Support contact", "[INSERT EMAIL/PHONE]"]], [44*mm, 120*mm])]
    story += [heading("1. Parent Guide"), heading("1.1 Create an account", 2), *bullets(["Open the application and select Register.", "Enter your name, email address, phone number and a strong password.", "Submit the form. Correct any highlighted validation errors.", "After successful registration, open the parent dashboard."]), heading("1.2 Add a learner", 2), *bullets(["Open My Learners and select Add learner.", "Enter the learner's name, date of birth, school and prior coding experience.", "Review the information and save it.", "Repeat this process to register another child."]), heading("1.3 Find a course", 2), *bullets(["Open Courses and filter or browse available learning tracks.", "Open a course to review its age range, description, prerequisites and learning outcomes.", "Compare online and in-person offerings, including price, duration, schedule and capacity."]), heading("1.4 Subscribe", 2), *bullets(["Select Subscribe on the preferred offering.", "Choose an eligible learner and confirm the delivery mode.", "Check the monthly price and timetable before confirming.", "The new subscription will appear as Pending Payment."]), heading("1.5 Submit payment details", 2), *bullets(["Open My Subscriptions and select the pending subscription.", "Choose the payment method and enter the amount, billing month and transaction reference.", "Submit once. The payment status changes to Submitted while the administrator verifies it.", "After approval, the subscription changes to Active."]), heading("1.6 Manage the account", 2), *bullets(["Use My Learners to update learner details.", "Use My Subscriptions to review course, schedule and status.", "Use Payment History to review submitted and verified payments.", "Sign out when using a shared device."])]
    story += [heading("2. Administrator Guide"), heading("2.1 Sign in", 2), *bullets(["Open the administrator URL and sign in with the authorised admin account.", "Confirm that the dashboard displays administrative navigation.", "Never share the production admin password with parents or learners."]), heading("2.2 Create a course", 2), *bullets(["Open Courses and select Add course.", "Enter the title, description, level, age range, prerequisites and learning outcomes.", "Save as draft while reviewing the content.", "Add at least one active offering, then publish the course."]), heading("2.3 Configure an offering", 2), *bullets(["Choose Online or In-person.", "Enter the monthly price. Baseline examples are GHS 300 online and GHS 500 in-person.", "Enter duration, two weekly meeting days, two hours per session, start time and capacity.", "For online delivery, add meeting information securely; for in-person delivery, add the location."]), heading("2.4 Verify a payment", 2), *bullets(["Open Payments and filter to Submitted.", "Compare the transaction reference, amount and billing month with the payment record outside the system.", "Approve only a confirmed transaction; otherwise reject it with a useful reason.", "Confirm that an approved initial payment activates the subscription."]), heading("2.5 Monitor subscriptions", 2), *bullets(["Use the dashboard to review active subscriptions, pending payments and recent activity.", "Open Subscriptions to filter by status, course or delivery mode.", "Do not directly alter prices on historical subscriptions; they preserve the agreed price."])]
    story += [heading("3. Status Reference"), table(["Status", "Meaning", "Expected action"], [
        ["Pending Payment", "Subscription exists but no accepted payment", "Parent submits payment reference"],
        ["Payment Submitted", "Reference awaits verification", "Administrator verifies transaction"],
        ["Active", "Subscription is confirmed", "Parent follows schedule; admin manages class"],
        ["Completed", "Course duration finished", "Retain for history or recommend next course"],
        ["Cancelled", "Subscription ended before completion", "No new activity unless re-enrolled"],
        ["Expired", "Subscription period ended without renewal", "Renew or create a new subscription"],
    ], [34*mm, 69*mm, 61*mm])]
    story += [heading("4. Troubleshooting"), table(["Problem", "What to do"], [
        ["Cannot sign in", "Check email and password, then retry. If the issue remains, contact the administrator."],
        ["Course not visible", "The course may be draft, archived or have no active offering."],
        ["Learner is not eligible", "Check the date of birth and course age range; select a suitable course."],
        ["Subscription already exists", "Open My Subscriptions and use the existing active or pending record."],
        ["Payment remains submitted", "Verification is manual. Confirm the reference is correct and contact support."],
        ["Page shows an error", "Refresh once. Record the time and action, then contact support without sharing passwords."],
    ], [48*mm, 116*mm])]
    story += [heading("5. Security and Privacy"), *bullets(["Use a unique password and keep it private.", "Do not place passwords, card PINs or Mobile Money PINs in payment-reference fields.", "Administrators should verify ownership before discussing a learner's information.", "Sign out on shared devices and report suspicious access immediately.", "Only the minimum learner information required for enrolment should be collected."])]
    story += [heading("6. Quick Acceptance Checklist"), *bullets(["Parent can register and sign in.", "Parent can create a learner and view published courses.", "Correct online/in-person price appears before subscription confirmation.", "Parent can submit a payment reference and view its status.", "Administrator can publish a course and verify a payment.", "Unauthorised users cannot access administrative pages."])]
    document(OUT/"User_Manual.pdf", "Adels Coding Hub User Manual").build(story)


if __name__ == "__main__":
    build_project_documentation()
    build_srs()
    build_testing()
    build_debt()
    build_manual()
    print(f"Created PDFs in {OUT.resolve()}")
