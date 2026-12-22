// ===== Iron Factory site settings (edit this file) =====
// Membership plans: n = name, m = months, p = price (INR), f = features
const PLANS=[
 {n:'Monthly',m:1,p:1500,f:['Full gym access','Cardio + weights','Locker access']},
 {n:'Quarterly',m:3,p:4000,f:['3 months access','Free fitness assessment','Locker access'],pop:1},
 {n:'Half-Yearly',m:6,p:7000,f:['6 months access','Diet guidance','1 free PT session']},
 {n:'Yearly',m:12,p:12000,f:['12 months access','Diet + workout plan','3 free PT sessions']}
];

// Staff login hash = SHA-256 of  username:password  (username in lower case).
// Default login -> username: staff   password: Iron@2026   (CHANGE THIS, see README)
const CRED='1de650d177c05357f43ebbb14608a5703cd997140961e0353e0847389576a00a';
