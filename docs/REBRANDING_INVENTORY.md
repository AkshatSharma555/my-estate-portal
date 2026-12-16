# Rebranding Inventory (JMM Homes -> Akshat Estates)

> **Audit Rule:** No branding files were modified in Batch 00. This inventory catalogues every legacy reference, personal/founder artifact, fabricated/legacy testimonial, map embed, and asset requiring replacement or explicit concept labelling in **Batch 02**.

---

## 1. Summary of Target Brand Identity

- **Brand Name:** Akshat Estates
- **Founder / Owner:** Akshat Sharma
- **Tagline:** *Designed for life. Built for tomorrow.*
- **Product:** Estate Portal 2.0
- **Critical Rules:**
  - Never reuse `Mhatre.jpg` (Vipul Mhatre's photo) as Akshat Sharma.
  - Do not fabricate real business addresses, phone numbers, emails, years of experience, client testimonials, certifications, or completed project counts. Use explicitly labelled concept/demo placeholders until authentic business information is supplied.
  - Do not alter historical Git commits or third-party `node_modules`.

---

## 2. File-by-File Inventory

### A. Metadata & Static Public Assets
| File | Line(s) / Target | Current Legacy Content | Action Needed (Batch 02) |
| :--- | :--- | :--- | :--- |
| [frontend/index.html](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/index.html#L5-L10) | Line 5, Line 10 | `<title>JMM homes</title>`, generic orange house `/logo.svg`, Google Font `Inter` | Update title (`Akshat Estates — Designed for life. Built for tomorrow.`), add SEO meta tags, replace favicon/logo, load `Playfair Display` & `Manrope` |
| [frontend/public/logo.svg](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/public/logo.svg) | Entire file | Generic SVG Repo house icon (`#FFA44C` / `#493B4E`) | Replace with custom Akshat Estates architectural monogram/mark |

### B. Image Assets (`frontend/src/assets/`)
| File | Used In | Legacy / Status | Action Needed (Batch 02) |
| :--- | :--- | :--- | :--- |
| `frontend/src/assets/Mhatre.jpg` | [AboutPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/pages/AboutPage.jsx#L7) | Photograph of previous founder Vipul Mhatre | **Remove immediately** in Batch 02; replace with Akshat Sharma's approved photo or architectural studio visual |
| `frontend/src/assets/sahil.png` | Unused | Orphaned personal asset | Audit with owner; remove if unused |
| `frontend/src/assets/vedang.png` | Unused | Orphaned personal asset | Audit with owner; remove if unused |
| `frontend/src/assets/vishal.png` | Unused | Orphaned personal asset | Audit with owner; remove if unused |

### C. Global Navigation & Footer
| File | Line(s) | Current Legacy Content | Action Needed (Batch 02) |
| :--- | :--- | :--- | :--- |
| [Header.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/components/Header.jsx#L70-L72) | 70–72 | Text logo `JMM Homes` | Replace with Akshat Estates brand mark + wordmark |
| [Footer.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/components/Footer.jsx#L7-L11) | 7–11 | Social links (`Instagram`, `LinkedIn`, `Facebook`) all point to `url: '#'` | Replace with verified social URLs or remove dead links |
| [Footer.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/components/Footer.jsx#L46-L49) | 46–49 | `JMM Homes` heading and brand blurb | Update to Akshat Estates positioning & tagline |
| [Footer.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/components/Footer.jsx#L75-L79) | 75–79 | `Nerul, Navi Mumbai`, `contact@jmmhomes.in`, `91 99207 02559` | Remove legacy contact info; use owner-approved contact info or explicit concept placeholder |
| [Footer.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/components/Footer.jsx#L83) | 83 | `© {year} JMM Homes. All Rights Reserved.` | Update copyright to `Akshat Estates` |

### D. Landing Page & Home Components
| File | Line(s) | Current Legacy Content | Action Needed (Batch 02 / 03) |
| :--- | :--- | :--- | :--- |
| [HeroSection.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/components/home/HeroSection.jsx#L9-L13) | 9–13 | Unverified legacy stats (`15+ Years of Experience`, `200+ Projects Delivered`, `100% Client Satisfaction`) | Replace with authentic metrics or explicitly labelled architectural/service highlights |
| [HeroSection.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/components/home/HeroSection.jsx#L48) | 48 | `"At JMM Homes, we don't just build structures... With over 15 years of excellence..."` | Rewrite for Akshat Estates & Akshat Sharma vision/tagline |
| [Testimonials.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/components/home/Testimonials.jsx#L11-L27) | 11–27 | Hardcoded quotes (`Prakash Gupta / Aarohana Sky Villas`, `Anjali Mehta / Serene Gardens`, `Vikram Singh, CEO of TechCorp / Elysian Business Hub`), quoting `"JMM Homes transformed our vision..."` | Remove legacy/fabricated client testimonials; replace with authentic testimonials when available or an explicitly labelled concept/design philosophy showcase |

### E. About Page
| File | Line(s) | Current Legacy Content | Action Needed (Batch 02 / 03) |
| :--- | :--- | :--- | :--- |
| [AboutPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/pages/AboutPage.jsx#L7) | 7 | `import ceoImage from '../assets/Mhatre.jpg'` | Remove import and delete `Mhatre.jpg` |
| [AboutPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/pages/AboutPage.jsx#L27-L32) | 27–32 | Timeline (`2018 Foundation Laid: JMM Homes was founded...`, `2020`, `2022`, `2024: 50+ Happy Families`) | Replace legacy company history with authentic Akshat Estates studio story / roadmap |
| [AboutPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/pages/AboutPage.jsx#L34-L38) | 34–38 | Stats (`30+ Projects Completed`, `50+ Happy Families`, `99% Client Satisfaction`) — also conflicts with HeroSection (`200+ Projects`, `100%`) | Remove inconsistent unverified numbers |
| [AboutPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/pages/AboutPage.jsx#L40-L44) | 40–44 | Legacy testimonials (`Rohan & Priya Sharma` referencing `JMM Homes`, `Anjali Mehta`, `Vikram Singh`) | Remove/replace with authentic testimonials or concept showcase |
| [AboutPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/pages/AboutPage.jsx#L66) | 66 | `"JMM Homes was founded on the principle..."` | Rewrite for Akshat Estates |
| [AboutPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/pages/AboutPage.jsx#L76-L91) | 76–91 | Photo alt `"Vipul Mhatre, CEO of JMM Homes"`, heading `Vipul Mhatre`, subtitle `CEO & Founder, JMM Homes`, bio referencing `JM Mhatre Infra Logistics` & `JMM Homes` | Completely replace with Akshat Sharma founder profile & approved bio/visuals |

### F. Contact Page
| File | Line(s) | Current Legacy Content | Action Needed (Batch 02 / 03) |
| :--- | :--- | :--- | :--- |
| [ContactPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/pages/ContactPage.jsx#L12) | 12 | FAQ: `"In which cities do you operate?"` -> `Mumbai, Navi Mumbai, Pune` | Verify with Akshat Sharma before keeping/updating service regions |
| [ContactPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/pages/ContactPage.jsx#L110-L112) | 110–112 | `Nerul, Navi Mumbai`, `contact@jmmhomes.in`, `+91 99207 02559` | Replace with authentic Akshat Estates contact details or explicitly labelled demo details |
| [ContactPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/pages/ContactPage.jsx#L118) | 118 | Google Maps embed pointing to `JMM HOMES` (`!2sJMM%20HOMES`, Nerul coordinates) | Remove `JMM HOMES` map embed; replace with verified studio location or omit until confirmed |

### G. Admin UI & Unused Components
| File | Line(s) | Current Legacy Content | Action Needed (Batch 02) |
| :--- | :--- | :--- | :--- |
| [AdminLoginPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/pages/AdminLoginPage.jsx#L29) | 29 | Generic `Admin Login` with orange accent (`bg-orange-500`) | Rebrand with Akshat Estates header & `#111C19` / `#C4AA78` theme |
| [AdminRegisterPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/pages/AdminRegisterPage.jsx#L41) | 41 | Generic `Create First Admin` | Rebrand & secure/restrict registration flow |
| [AdminDashboardPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/pages/AdminDashboardPage.jsx#L60) | 60 | Generic `Admin Dashboard` | Rebrand as Akshat Estates Studio Console |
| [ProfileCard.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/components/ProfileCard.jsx#L38-L40) | 38–40 | Unused ReactBits template defaults (`Javi A. Torres`, `javicodes`) | Remove unused component or refactor for Akshat Estates if needed |

### H. Backend, Database & Documentation
| File | Line(s) | Current Legacy Content | Action Needed (Batch 01 / 02) |
| :--- | :--- | :--- | :--- |
| [backend/src/db/index.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/db/index.js#L6) | 6 | Hardcoded DB suffix `/jmm_homes` | Make DB name configurable via `MONGO_URI` / `DB_NAME` (plan safe migration if live data exists in `jmm_homes`) |
| [README.md](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/README.md#L236,L239) | 236, 239 | `jmmhomesloginsupersecretkey` & `AKSHAT-IS-THE-BEST-SECRET-2025` example secrets | Replace with safe placeholder instructions and update README for Estate Portal 2.0 |
| **Live Database & Cloudinary** | — | Existing `Project` documents / Cloudinary images (observed on deployed site if accessible) | Audit existing project entries before modifying/deleting; never silently erase live user assets |
