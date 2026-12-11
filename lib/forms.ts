// Application forms — same sections & fields as the original ccraf.com forms.
export type FF = {
  name: string; label: string;
  type: "text" | "email" | "tel" | "date" | "number" | "select" | "radio" | "checkboxes" | "textarea" | "file" | "agree";
  required?: boolean; options?: string[]; placeholder?: string; words?: number; half?: boolean; help?: string; accept?: string; public?: boolean;
};
export type FormDef = { title: string; intro?: string; submit: string; sections: { title: string; fields: FF[] }[] };

const GENDER = ["Male", "Female", "Other", "Prefer not to say"];
const personal = (extra: FF[] = []): { title: string; fields: FF[] } => ({
  title: "Personal Details",
  fields: [
    { name: "name", label: "Full Name", type: "text", required: true, half: true },
    { name: "gender", label: "Gender", type: "select", options: GENDER, half: true },
    { name: "dob", label: "Date of Birth", type: "date", half: true },
    { name: "phone", label: "Mobile Number", type: "tel", required: true, half: true },
    { name: "email", label: "Email Address", type: "email", required: true, half: true },
    { name: "city", label: "Current City & State", type: "text", required: true, half: true },
    ...extra,
  ],
});

export const FORMS: Record<string, FormDef> = {
  volunteer: {
    title: "Volunteer Registration Form",
    intro: "Volunteers are the heart of our community initiatives. If you care about social change, education, mental well-being, gender equity, research or community development, contribute your time and skills with CCRAF.",
    submit: "Submit Application",
    sections: [
      personal(),
      { title: "Educational / Professional Details", fields: [
        { name: "qualification", label: "Highest Qualification", type: "text", required: true, half: true },
        { name: "field", label: "Field of Study / Profession", type: "text", required: true, half: true },
        { name: "organization", label: "Name of Institution / Organization (if applicable)", type: "text" },
      ] },
      { title: "Volunteering Preferences", fields: [
        { name: "interests", label: "Area(s) of Interest", type: "checkboxes", required: true, options: ["Student Mental Health & Well-being", "Psycho-education & Life Skills", "Career Guidance & Mentorship", "Women Empowerment & Gender Equity", "Community Outreach & Awareness", "Research & Documentation", "Content Writing / Media / Social Media", "Event Coordination", "Digital Support / IT", "Other"] },
        { name: "mode", label: "Mode of Volunteering", type: "select", required: true, options: ["On-ground", "Online", "Hybrid"], half: true },
        { name: "location", label: "Preferred Location (City/District/Remote)", type: "text", required: true, half: true },
        { name: "availability", label: "Availability", type: "radio", required: true, options: ["Weekdays", "Weekends", "Flexible"], half: true },
        { name: "commitment", label: "Time Commitment", type: "radio", required: true, options: ["2–4 hours/week", "5–10 hours/week", "Project-based"], half: true },
      ] },
      { title: "Skills & Experience", fields: [
        { name: "skills", label: "Key Skills / Expertise", type: "textarea", placeholder: "e.g. counselling, teaching, research, fieldwork, design…" },
        { name: "experience", label: "Previous Volunteering / Social Work Experience (if any)", type: "textarea" },
        { name: "message", label: "Why do you want to volunteer with CCRAF?", type: "textarea", required: true, words: 250 },
      ] },
      { title: "Upload Resume / Profile", fields: [
        { name: "resume", label: "Resume / Profile (PDF or DOC)", type: "file", half: true },
        { name: "photo", label: "Your photo (optional — shown on our website after approval)", type: "file", accept: "image/*", public: true, half: true },
      ] },
      { title: "Declaration", fields: [{ name: "agree", label: "I declare that the information provided is true to the best of my knowledge and understand that volunteering is unpaid unless stated otherwise. I agree to the terms and conditions.", type: "agree", required: true }] },
    ],
  },
  partner: {
    title: "Partnership Expression of Interest Form",
    intro: "Social change happens through collaboration. We welcome institutions, organisations, professionals and networks who share our commitment to well-being, education, mental health, gender equity and community development. Fill in the form and our team will get in touch.",
    submit: "Submit Application",
    sections: [
      { title: "1. Organization / Institution Details", fields: [
        { name: "organization", label: "Name of Organization / Institution", type: "text", required: true },
        { name: "orgType", label: "Type of Organization", type: "select", required: true, half: true, options: ["NGO / Civil Society Organization", "Academic Institution / University", "CSR / Corporate", "Government / Semi-Government Body", "Trust / Foundation", "Startup / Social Enterprise", "Individual Professional / Expert", "Other"] },
        { name: "year", label: "Year of Establishment", type: "text", half: true },
        { name: "website", label: "Website / Social Media Link", type: "text" },
      ] },
      { title: "2. Contact Person Details", fields: [
        { name: "name", label: "Full Name", type: "text", required: true, half: true },
        { name: "position", label: "Designation", type: "text", required: true, half: true },
        { name: "phone", label: "Mobile Number", type: "tel", required: true, half: true },
        { name: "email", label: "Email Address", type: "email", required: true, half: true },
        { name: "city", label: "City, State & Country", type: "text", required: true },
      ] },
      { title: "3. Areas of Partnership Interest", fields: [
        { name: "interests", label: "You may select more than one", type: "checkboxes", options: ["Student Mental Health & Well-being", "Psycho-education & Life Skills", "School & Higher Education Programmes", "Women Empowerment & Gender Equity", "Skill Development & Employability", "Community Outreach & Awareness", "Research, Documentation & Impact Assessment", "Training & Capacity Building", "Digital Well-being & Responsible Technology Use", "Advocacy, Policy & Knowledge Partnerships", "CSR & Sponsored Programmes", "Other"] },
      ] },
      { title: "4. Proposed Nature of Partnership", fields: [
        { name: "collaboration", label: "Type of Collaboration", type: "select", required: true, half: true, options: ["Programme / Project Implementation", "Academic & Research Collaboration", "CSR / Financial Support", "Technical / Knowledge Support", "Training & Resource Sharing", "Media & Communication Support", "Long-term Strategic Partnership"] },
        { name: "duration", label: "Proposed Duration", type: "radio", required: true, half: true, options: ["Short-term (up to 6 months)", "Medium-term (6–12 months)", "Long-term (1 year or more)"] },
      ] },
      { title: "5. Brief Description of Partnership Proposal", fields: [{ name: "message", label: "Describe your idea, objectives or expectations (300–400 words)", type: "textarea", required: true, words: 400 }] },
      { title: "6. Previous Experience (Optional)", fields: [{ name: "experience", label: "Experience in social development, education, mental health, women empowerment or related fields", type: "textarea" }] },
      { title: "7. Upload Supporting Documents (Optional)", fields: [
        { name: "profileDoc", label: "Organization Profile / Brochure", type: "file", half: true },
        { name: "conceptDoc", label: "CSR Policy / Concept Note", type: "file", half: true },
        { name: "otherDoc", label: "Any relevant documents", type: "file", half: true },
        { name: "logo", label: "Organization Logo (shown on our website after approval)", type: "file", accept: "image/*", public: true, half: true },
      ] },
      { title: "8. Declaration", fields: [{ name: "agree", label: "I confirm the above information is correct. I agree to the terms and conditions.", type: "agree", required: true }] },
    ],
  },
  internship: {
    title: "Internship Application Form",
    intro: "Open to UG, PG, M.Phil. and Ph.D. students (any year/semester) and recent graduates with at least 55% in the last completed degree or semester. Duration 4–12 weeks · Online / Offline / Hybrid · Non-stipendiary · Completion certificate.",
    submit: "Send Application",
    sections: [
      personal(),
      { title: "Academic Details", fields: [
        { name: "course", label: "Current Course / Degree", type: "text", required: true, half: true },
        { name: "yearSem", label: "Year / Semester", type: "select", half: true, options: ["1st Year / Sem 1–2", "2nd Year / Sem 3–4", "3rd Year / Sem 5–6", "4th Year / Sem 7–8", "Final Year", "M.Phil.", "Ph.D.", "Recent Graduate / Awaiting Result"] },
        { name: "discipline", label: "Discipline / Subject Area", type: "text", half: true },
        { name: "organization", label: "Name of University / Institution", type: "text", required: true, half: true },
        { name: "score", label: "Percentage / CGPA in Last Examination", type: "text", half: true },
      ] },
      { title: "Internship Preferences", fields: [
        { name: "interests", label: "Preferred Focus Area(s)", type: "checkboxes", options: ["Student Mental Health", "Academic Well-being", "Career Guidance & Life Skills", "Digital Well-being", "Gender Equity & Women Empowerment", "Research & Documentation", "Community Outreach", "Content & Advocacy", "Other"] },
        { name: "mode", label: "Preferred Mode", type: "radio", options: ["Online", "Offline", "Hybrid"], half: true },
        { name: "duration", label: "Preferred Duration", type: "radio", options: ["4 weeks", "6 weeks", "8 weeks", "12 weeks"], half: true },
        { name: "startDate", label: "Tentative Start Date", type: "date", half: true },
      ] },
      { title: "Skills & Motivation", fields: [
        { name: "skills", label: "Key Skills / Competencies", type: "textarea" },
        { name: "experience", label: "Prior Internship / Field Experience (if any)", type: "textarea" },
        { name: "message", label: "Why do you wish to intern with CCRAF?", type: "textarea", required: true, words: 250 },
      ] },
      { title: "Uploads", fields: [
        { name: "resume", label: "CV / Resume (PDF/DOC)", type: "file", required: true },
        { name: "idCard", label: "Bonafide / ID Card", type: "file", half: true },
        { name: "sample", label: "Writing Sample / Research Abstract", type: "file", half: true },
        { name: "photo", label: "Your photo (optional — shown on our website after approval)", type: "file", accept: "image/*", public: true },
      ] },
      { title: "Declaration", fields: [{ name: "agree", label: "I confirm the information is true and correct, and I understand the internship is non-stipendiary and a voluntary learning engagement. I agree to the terms and conditions.", type: "agree", required: true }] },
    ],
  },
  career: {
    title: "Career Application Form",
    intro: "Full-time, part-time, contractual, internship and volunteer engagements are available.",
    submit: "Send Application",
    sections: [
      personal(),
      { title: "Position Applied For", fields: [
        { name: "category", label: "Position Category", type: "select", required: true, half: true, options: ["Programme / Project Staff", "Research & Documentation", "Field Coordinator / Community Worker", "Training & Capacity Building", "Counselling / Psychology", "Advocacy & Policy", "Administration / Accounts", "Communication / Media", "Volunteer", "Intern", "Other"] },
        { name: "position", label: "Specific Position / Role Applied For", type: "text", half: true },
        { name: "location", label: "Preferred Location (District/State/Remote)", type: "text", half: true },
        { name: "engagement", label: "Nature of Engagement", type: "radio", required: true, half: true, options: ["Full-time", "Part-time", "Contractual", "Internship", "Volunteer"] },
      ] },
      { title: "Education", fields: [
        { name: "qualification", label: "Highest Qualification", type: "text", half: true },
        { name: "specialization", label: "Specialization / Subject Area", type: "text", half: true },
        { name: "organization", label: "Name of Institution / University", type: "text", half: true },
        { name: "yearDone", label: "Year of Completion", type: "text", half: true },
      ] },
      { title: "Experience", fields: [
        { name: "totalExp", label: "Total Work Experience (in years)", type: "text", half: true },
        { name: "currentOrg", label: "Current Organization (if applicable)", type: "text", half: true },
        { name: "sectorExp", label: "Relevant Experience in Social / Development Sector (if any)", type: "textarea" },
        { name: "skills", label: "Key Skills & Competencies", type: "textarea" },
        { name: "message", label: "Why do you want to work with our organization?", type: "textarea", required: true, words: 300 },
      ] },
      { title: "Availability", fields: [
        { name: "joining", label: "Earliest Joining Date", type: "date", half: true },
        { name: "salary", label: "Expected Honorarium / Salary (if applicable)", type: "text", half: true },
        { name: "travel", label: "Willingness to Travel / Work in Field Areas", type: "radio", options: ["Yes", "No"] },
      ] },
      { title: "Uploads", fields: [
        { name: "resume", label: "Resume / CV (PDF or DOC, max 5 MB)", type: "file", required: true },
        { name: "cover", label: "Cover Letter", type: "file", half: true },
        { name: "certs", label: "Relevant Certificates", type: "file", half: true },
      ] },
      { title: "Declaration", fields: [{ name: "agree", label: "I declare that the information given is true and correct; false information may lead to disqualification. I agree to the terms and conditions.", type: "agree", required: true }] },
    ],
  },
};
