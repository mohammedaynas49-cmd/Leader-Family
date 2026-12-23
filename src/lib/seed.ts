import { hashPassword } from "./auth";
import type { SiteDatabase, SiteTextEntry } from "./types";

const NOW = "2026-12-23T09:00:00.000Z";

function text(
  key: string,
  group: SiteTextEntry["group"],
  label: string,
  fr: string,
  ar: string
): SiteTextEntry {
  return { key, group, label, fr, ar, updatedAt: NOW };
}

export function buildSeedDatabase(): SiteDatabase {
  const adminEmail = (process.env.ADMIN_SEED_EMAIL || "admin@daralkarama.org").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || "KaramaAdmin2026!";
  const adminName = process.env.ADMIN_SEED_NAME || "Milouda (Admin)";

  return {
    version: 1,
    updatedAt: NOW,
    texts: [
      // Topbar & navigation
      text("topbar_badge", "topbar", "Badge du bandeau supérieur", "Permanence sociale · mardi matin", "استقبال اجتماعي · صباح الثلاثاء"),
      text("topbar_schedule", "topbar", "Texte horaire du bandeau", "Casablanca · permanence sociale le mardi matin", "الدار البيضاء · استقبال اجتماعي صباح كل ثلاثاء"),
      text("brand_name", "topbar", "Nom de l'association (FR)", "Dar Al Karama", "Dar Al Karama"),
      text("brand_arabic", "topbar", "Nom de l'association (AR)", "دار الكرامة", "دار الكرامة"),
      text("nav_about", "topbar", "Lien menu : Association", "L'association", "الجمعية"),
      text("nav_actions", "topbar", "Lien menu : Actions", "Nos actions", "برامجنا"),
      text("nav_news", "topbar", "Lien menu : Actualités", "Actualités", "الأخبار"),
      text("nav_sponsor", "topbar", "Lien menu : Parrainage", "Parrainage", "كفالة الأيتام"),
      text("nav_volunteer", "topbar", "Lien menu : Bénévolat", "Bénévolat", "التطوع"),
      text("nav_contact", "topbar", "Lien menu : Contact", "Contact", "تواصل معنا"),
      text("nav_donate", "topbar", "Bouton principal : Don", "Faire un don", "تبرع الآن"),
      text("nav_admin", "topbar", "Lien espace administration", "Administration", "الإدارة"),

      // Hero
      text("hero_eyebrow", "hero", "Surtitre d'accueil", "Association de solidarité · Casablanca · Depuis 2014", "جمعية تضامنية · الدار البيضاء · منذ 2014"),
      text("hero_title", "hero", "Titre principal d'accueil", "Une aide simple, près des familles.", "مساعدة بسيطة، قريبة من الأسر."),
      text("hero_text", "hero", "Sous-titre d'accueil", "Dar Al Karama aide les familles pauvres, parraine les orphelins et accompagne les familles après une catastrophe. Nous organisons aussi des cercles gratuits de mémorisation du Coran pour les enfants et les jeunes.", "تساعد دار الكرامة الأسر المعوزة، وتكفل الأيتام، وتواكب العائلات المتضررة بعد الكوارث. كما ننظم حلقات مجانية لتحفيظ القرآن الكريم للأطفال والشباب."),
      text("hero_cta_primary", "hero", "Bouton principal accueil", "Faire un don", "تبرع الآن"),
      text("hero_cta_secondary", "hero", "Bouton secondaire accueil", "Voir nos actions", "اكتشف برامجنا"),
      text("hero_image_alt", "hero", "Description photo d'accueil", "Bénévoles remettant des paniers à une famille dans une cour ensoleillée.", "متطوعون يسلمون قفة غذائية لأسرة في فناء مشمس."),

      // Home sections
      text("team_strip_label", "sections", "Libellé bandeau équipe", "L'équipe", "الفريق"),
      text("pillars_eyebrow", "sections", "Surtitre : Ce que nous faisons", "Ce que nous faisons", "ماذا نقدم"),
      text("pillars_title", "sections", "Titre : Quatre aides", "Quatre aides, expliquées simplement.", "أربعة محاور، بشرح بسيط وواضح."),
      text("actions_eyebrow", "sections", "Surtitre : Nos actions", "Nos actions", "برامجنا الميدانية"),
      text("actions_title", "sections", "Titre : Nos actions (accueil)", "Cinq actions, du panier au Coran.", "خمسة برامج، من القفة إلى القرآن."),
      text("actions_page_title", "sections", "Titre page Actions", "Cinq actions, expliquées simplement.", "خمسة برامج، بشرح بسيط وواضح."),
      text("actions_page_intro", "sections", "Introduction page Actions", "Chaque action a un responsable, un budget clair, et une façon simple de participer : un don, du temps, ou une inscription. Vous pouvez aider une action précise, ou laisser l’équipe choisir.", "لكل برنامج مسؤول وميزانية واضحة وطريقة بسيطة للمشاركة: تبرع أو تطوع أو تسجيل. يمكنك دعم برنامج معين أو ترك الاختيار للفريق."),
      text("actions_all_cta", "sections", "Lien toutes les actions", "Toutes les actions", "كل البرامج"),
      text("actions_detail_cta", "sections", "Lien voir détail action", "Voir le détail", "عرض التفاصيل"),
      text("actions_practice_title", "sections", "Titre sous-section En pratique", "En pratique", "على أرض الواقع"),
      text("testimonials_eyebrow", "sections", "Surtitre témoignages", "Paroles", "شهادات"),
      text("testimonials_title", "sections", "Titre témoignages", "Ils racontent l’aide, simplement.", "يحكون تجربتهم بكل بساطة."),
      text("news_eyebrow", "sections", "Surtitre actualités", "Actualités", "الأخبار"),
      text("news_title", "sections", "Titre actualités (accueil)", "Ce qui s’est passé récemment.", "آخر أخبار الميدان."),
      text("news_page_title", "sections", "Titre page Actualités", "Les nouvelles du terrain, en clair.", "أخبار الميدان بكل وضوح."),
      text("news_all_cta", "sections", "Lien toutes les actualités", "Toutes les actualités", "كل الأخبار"),
      text("news_back_cta", "sections", "Lien retour actualités", "Toutes les actualités", "العودة إلى الأخبار"),
      text("support_eyebrow", "sections", "Surtitre soutien", "Soutenir", "ادعم عملنا"),
      text("support_title", "sections", "Titre bloc don rapide", "Un petit don aide déjà. Voici des exemples.", "تبرع صغير يصنع فرقاً. هذه أمثلة ملموسة."),
      text("support_other_amount", "sections", "Bouton autre montant", "Autre montant", "مبلغ آخر"),
      text("partners_label", "sections", "Titre partenaires", "Ils nous accompagnent avec discrétion", "شركاء يرافقوننا بتواضع"),

      // About
      text("about_eyebrow", "about", "Surtitre section Qui nous sommes", "Qui nous sommes", "من نحن"),
      text("about_home_title", "about", "Titre Qui nous sommes (accueil)", "On accueille, on écoute, on revient.", "نستقبل، نستمع، ونعود للمتابعة."),
      text("about_home_p1", "about", "Paragraphe 1 Qui nous sommes (accueil)", "Dar Al Karama est née en 2014 à Casablanca, entre travailleurs sociaux, enseignants et voisins. Le local est à Bourgogne, 18 rue Ibn Khaldoun. On y parle darija tous les jours. Le français sert aux dossiers.", "تأسست دار الكرامة سنة 2014 في الدار البيضاء بمبادرة من مساعدين اجتماعيين وأساتذة وجيران. يقع مقرنا في حي بورغون، 18 زنقة ابن خلدون. نتواصل بالدارجة يومياً، ونستعمل الفرنسية في الملفات."),
      text("about_home_p2", "about", "Paragraphe 2 Qui nous sommes (accueil)", "Le mardi matin, de 9 h à 12 h, vous pouvez venir sans rendez-vous. 81 % de l’argent va directement aux familles : nourriture, loyer, école, soins, urgences et cercles de Coran. Les comptes sont lus chaque année en assemblée.", "صباح كل ثلاثاء، من الساعة 9 إلى 12، يمكنكم القدوم دون موعد. يذهب 81٪ من التبرعات مباشرة للأسر: الغذاء، الكراء، المدرسة، العلاج، الطوارئ وحلقات القرآن. وتُعرض الحسابات سنوياً في الجمع العام."),
      text("about_home_cta", "about", "Bouton Lire notre histoire", "Lire notre histoire", "اقرأ قصتنا"),
      text("about_page_eyebrow", "about", "Surtitre page À propos", "L'association", "الجمعية"),
      text("about_title", "about", "Titre principal page À propos", "Qui est Dar Al Karama.", "من هي دار الكرامة."),
      text("about_intro", "about", "Introduction page À propos", "Nous aidons les familles qui n’arrivent plus à tenir le mois, les enfants qui ont perdu un parent, et les foyers touchés par un séisme, une inondation ou un incendie. L’aide est simple. Nous la répétons.", "نساعد الأسر التي يصعب عليها إكمال الشهر، والأطفال الذين فقدوا أحد الوالدين، والعائلات المتضررة من زلزال أو فيضان أو حريق. مساعدتنا بسيطة ومستمرة."),
      text("about_story_title", "about", "Titre Comment tout a commencé", "Comment tout a commencé", "كيف بدأت القصة"),
      text("about_p1", "about", "Paragraphe 1 histoire", "En 2014, des travailleurs sociaux de Casablanca voyaient les mêmes familles passer d’un guichet à l’autre : un papier manquant, un loyer en retard, un enfant qui n’était plus à l’école. Ils ont ouvert une pièce, puis le local de Bourgogne.", "في عام 2014، كان مساعدون اجتماعيون بالدار البيضاء يرون الأسر نفسها تتنقل بين الإدارات: وثيقة ناقصة، كراء متأخر، طفل منقطع عن الدراسة. فافتتحوا غرفة صغيرة، ثم المقر الحالي في بورغون."),
      text("about_p2", "about", "Paragraphe 2 histoire", "Aujourd’hui, l’association fait quatre choses. Elle aide les familles pauvres (nourriture, loyer, soins, visites). Elle parraine des orphelins, sans publier leur photo. Elle intervient après une catastrophe, puis elle reste pour le logement et l’école. Elle tient des cercles gratuits de mémorisation du Coran pour les petits et les jeunes.", "اليوم، تقوم الجمعية بأربع مهام: دعم الأسر المعوزة (غذاء، كراء، علاج، زيارات)، كفالة الأيتام دون نشر صورهم، التدخل عقب الكوارث والمتابعة حتى السكن والمدرسة، وتنظيم حلقات مجانية لتحفيظ القرآن الكريم للأطفال والشباب."),
      text("about_p3", "about", "Paragraphe 3 histoire", "Pour demander de l’aide, venez le mardi de 9 h à 12 h, sans rendez-vous, ou appelez. Pour inscrire un enfant au Coran, venez le même matin avec un parent et un extrait d’acte de naissance. On parle darija. Le français sert aux dossiers.", "لطلب المساعدة، تفضلوا يوم الثلاثاء من 9 إلى 12 صباحاً دون موعد أو اتصلوا بنا. لتسجيل طفل في حلقات القرآن، احضروا نفس الصباح رفقة ولي الأمر ونسخة من عقد الازدياد."),
      text("about_dates_title", "about", "Titre Dates importantes", "Dates importantes", "محطات بارزة"),
      text("about_team_title", "about", "Titre section Équipe (À propos)", "Les personnes qui répondent", "الأشخاص الذين يجيبونكم"),
      text("about_team_note", "about", "Note sur les bénévoles et salaires", "Deux travailleuses sociales sont salariées. Le bureau est bénévole. 190 personnes donnent du temps : distributions, visites, école, urgences et cercles de Coran.", "مساعدتان اجتماعيتان متفرغتان بأجر، وأعضاء المكتب متطوعون بالكامل. يساهم 190 متطوعاً بوقتهم في التوزيع والزيارات والدعم المدرسي والطوارئ وحلقات القرآن."),
      text("about_cities_title", "about", "Titre villes d'intervention", "Les villes où nous travaillons", "المدن التي نعمل بها"),

      // Transparency
      text("transparency_eyebrow", "transparency", "Surtitre transparence", "Transparence", "الشفافية"),
      text("transparency_title", "transparency", "Titre transparence (accueil)", "Où va l’argent d’un don.", "أين يذهب كل درهم من تبرعك."),
      text("transparency_about_title", "transparency", "Titre transparence (À propos)", "La même répartition, chaque année.", "نفس التوزيع الواضح كل سنة."),
      text("transparency_text", "transparency", "Texte transparence", "Chaque année, l’assemblée lit la même répartition. L’aide aux familles passe en premier. Le bureau, en dernier. Personne au bureau n’est payé.", "في كل سنة، يُتلى نفس التوزيع في الجمع العام. مصلحة الأسر تأتي أولاً، والمكتب أخيراً. لا يتقاضى أي عضو في المكتب أجراً."),
      text("transparency_cta", "transparency", "Lien rapport 2025", "Lire le rapport 2025", "اقرأ تقرير 2025"),
      text("transparency_simulator_title", "transparency", "Titre simulateur de don", "Simuler la répartition de votre don", "محاكاة توزيع تبرعك"),

      // Don
      text("don_eyebrow", "don", "Surtitre page Don", "Faire un don", "تقديم تبرع"),
      text("don_title", "don", "Titre page Don", "Donner, simplement.", "عطاء بسيط وأثر واضح."),
      text("don_intro", "don", "Introduction page Don", "Avec 250 MAD, vous permettez les cahiers d’un enfant pour un mois, ou un mois de cercle de Coran (livre, cahier et goûter).", "بمبلغ 250 درهماً، توفرون دفاتر طفل لشهر كامل، أو شهراً في حلقة تحفيظ القرآن (مصحف ودفتر ووجبة خفيفة)."),
      text("don_notice", "don", "Note absence de débit bancaire", "Aucun montant n’est débité sur ce site. Votre intention est enregistrée pour notre équipe, qui vous contacte pour un virement ou un passage au local.", "لا يتم اقتطاع أي مبلغ عبر الموقع. تُسجل نية التبرع لدى فريقنا، الذي يتواصل معكم لترتيب التحويل البنكي أو الزيارة إلى المقر."),

      // Parrainage
      text("parrainage_eyebrow", "parrainage", "Surtitre page Parrainage", "Parrainage", "كفالة الأيتام"),
      text("parrainage_title", "parrainage", "Titre page Parrainage", "Un enfant suivi, chaque mois.", "طفل يتابَع برعاية شهرية مستمرة."),
      text("parrainage_intro", "parrainage", "Introduction page Parrainage", "Votre don mensuel paie l’école, le transport, les fournitures et les soins. L’enfant peut aussi rejoindre gratuitement le cercle de Coran. Vous ne recevez ni photo ni adresse. Deux lettres par an racontent l’essentiel.", "يغطي تبرعك الشهري المدرسة والنقل واللوازم والعلاج. ويمكن للطفل أيضاً الالتحاق مجاناً بحلقة القرآن. لا نرسل صوراً ولا عناوين حمايةً لخصوصيته، بل رسالتين سنوياً من المشرف."),
      text("parrainage_list_title", "parrainage", "Titre liste enfants suivis", "Les enfants suivis", "الأطفال المتابَعون"),
      text("parrainage_privacy_note", "parrainage", "Note confidentialité enfants", "Les prénoms sont changés. Les photos du site montrent nos ateliers, pas ces enfants. Le montant indiqué est ce qu’il faut chaque mois pour l’école, la santé et le suivi.", "الأسماء المعروضة مستعارة لحماية الأطفال. الصور في الموقع توثق ورشاتنا فقط. المبلغ المحدد يغطي المدرسة والصحة والمتابعة الشهرية."),

      // Bénévolat
      text("benevolat_eyebrow", "benevolat", "Surtitre page Bénévolat", "Bénévolat", "التطوع"),
      text("benevolat_title", "benevolat", "Titre page Bénévolat", "Votre temps aide autant qu’un don.", "وقتك يساعد بقدر ما يساعد التبرع."),
      text("benevolat_intro", "benevolat", "Introduction page Bénévolat", "Nous avons besoin de personnes régulières. Une demi-journée par semaine suffit : distribuer des paniers le matin, aider aux devoirs le mercredi, préparer les kits d’urgence, ou tenir un cercle de Coran le samedi ou le dimanche. Pour le Coran, il faut avoir mémorisé au moins une bonne partie du texte et aimer travailler avec les enfants.", "نحتاج إلى متطوعين منتظمين. نصف يوم في الأسبوع يكفي: توزيع القفف صباحاً، دعم الواجبات يوم الأربعاء، تجهيز حقائب الطوارئ، أو تأطير حلقة قرآن يوم السبت أو الأحد."),

      // Contact
      text("contact_eyebrow", "contact", "Surtitre page Contact", "Contact", "تواصل معنا"),
      text("contact_title", "contact", "Titre page Contact", "Écrire, appeler, ou venir le mardi matin.", "راسلونا، اتصلوا بنا، أو زورونا صباح الثلاثاء."),
      text("contact_address_line1", "contact", "Adresse ligne 1", "18, rue Ibn Khaldoun", "18، زنقة ابن خلدون"),
      text("contact_address_line2", "contact", "Adresse ligne 2", "Bourgogne, Casablanca 20050", "بورغون، الدار البيضاء 20050"),
      text("contact_phone", "contact", "Téléphone principal", "+212 5 22 48 19 30", "+212 5 22 48 19 30"),
      text("contact_email", "contact", "Email principal", "bonjour@daralkarama.org", "bonjour@daralkarama.org"),
      text("contact_hours", "contact", "Horaires d'ouverture", "Lundi — vendredi, 9h – 17h", "الإثنين — الجمعة، 9:00 – 17:00"),
      text("contact_permanence", "contact", "Horaires permanence sociale", "Permanence sociale le mardi, 9h – 12h, sans rendez-vous", "الاستقبال الاجتماعي يوم الثلاثاء، 9:00 – 12:00، دون موعد"),
      text("contact_urgent_title", "contact", "Titre bloc besoin d'aide", "Vous avez besoin d’aide maintenant ?", "هل تحتاج إلى مساعدة الآن؟"),
      text("contact_urgent_text", "contact", "Texte bloc besoin d'aide", "Venez le mardi de 9 h à 12 h, ou appelez. Si la ligne est prise, laissez un message : quelqu’un rappelle dans la journée. Pour le Coran, venez avec l’enfant, un parent et un extrait d’acte de naissance. En cas de catastrophe, indiquez la ville dans votre message.", "تفضلوا يوم الثلاثاء من 9 إلى 12 أو اتصلوا بنا. إن كان الخط مشغولاً اتركوا رسالة وسنعاود الاتصال بكم في نفس اليوم. في حالة كارثة، المرجو ذكر المدينة في الرسالة."),

      // Documents
      text("docs_eyebrow", "documents", "Surtitre page Documents", "Google Drive & Administration", "جوجل درايف والإدارة"),
      text("docs_title", "documents", "Titre page Documents", "Les textes du site, dans votre Drive et votre espace admin.", "نصوص الموقع، في جوجل درايف ولوحة الإدارة."),
      text("docs_intro", "documents", "Introduction page Documents", "Le site reste synchronisable avec la feuille « Textes du site » (colonnes fr et ar) et peut désormais être administré directement depuis le panneau sécurisé /admin pour modifier, ajouter ou supprimer chaque contenu.", "يبقى الموقع متزامناً مع جدول « Textes du site » (بالفرنسية والعربية)، ويمكن الآن إدارته مباشرة من لوحة التحكم الآمنة لإضافة وتعديل وحذف أي محتوى."),

      // Footer
      text("footer_description", "footer", "Description dans le pied de page", "Maison de solidarité pour les familles en précarité, les orphelins et les foyers touchés par une catastrophe. À Casablanca depuis 2014.", "دار للتضامن مع الأسر المعوزة والأيتام والعائلات المتضررة من الكوارث. في الدار البيضاء منذ 2014."),
      text("footer_nav_heading", "footer", "Titre colonne liens", "Aller vers", "روابط سريعة"),
      text("footer_office_heading", "footer", "Titre colonne adresse", "Le local", "المقر"),
      text("footer_copyright", "footer", "Mention copyright", "© 2026 Dar Al Karama. Association à but non lucratif.", "© 2026 دار الكرامة. جمعية غير ربحية."),
      text("footer_disclaimer", "footer", "Mention paiements pied de page", "Aucun paiement en ligne n’est prélevé : les demandes sont transmises à notre équipe pour un suivi humain.", "لا يتم أي اقتطاع مالي عبر الإنترنت: تصل الطلبات إلى فريقنا لمتابعة إنسانية مباشرة."),
    ],

    metrics: [
      { id: "m-1", value: "4 280", label: { fr: "familles accompagnées", ar: "أسرة متابَعة" }, order: 1 },
      { id: "m-2", value: "612", label: { fr: "orphelins parrainés", ar: "يتيم مكفول" }, order: 2 },
      { id: "m-3", value: "18", label: { fr: "opérations d'urgence", ar: "تدخل طارئ" }, order: 3 },
      { id: "m-4", value: "190", label: { fr: "bénévoles actifs", ar: "متطوع نشيط" }, order: 4 },
    ],

    pillars: [
      {
        id: "p-1",
        number: "01",
        title: { fr: "Familles pauvres", ar: "الأسر المعوزة" },
        description: {
          fr: "Un panier de courses, une aide au loyer, des médicaments et une visite à la maison. Le même référent revient, pour que la famille n’ait pas à tout réexpliquer.",
          ar: "قفة غذائية، مساعدة في الكراء، أدوية، وزيارة منزلية. يعود نفس المشرف حتى لا تضطر الأسرة لشرح وضعها من جديد.",
        },
        order: 1,
      },
      {
        id: "p-2",
        number: "02",
        title: { fr: "Orphelins", ar: "الأيتام" },
        description: {
          fr: "Chaque mois : l’école, la santé et un adulte de l’association. Pas de photo de l’enfant. Deux nouvelles par an pour le parrain.",
          ar: "كل شهر: المدرسة، الصحة، ومشرف من الجمعية. دون نشر صور الطفل. ورسالتان سنوياً للكفيل.",
        },
        order: 2,
      },
      {
        id: "p-3",
        number: "03",
        title: { fr: "Familles sinistrées", ar: "الأسر المتضررة" },
        description: {
          fr: "Après un séisme, une inondation ou un incendie : eau et couvertures la première nuit, un toit les semaines suivantes, puis le retour à l’école.",
          ar: "بعد زلزال أو فيضان أو حريق: ماء وأغطية في الليلة الأولى، مأوى في الأسابيع الموالية، ثم العودة إلى المدرسة.",
        },
        order: 3,
      },
      {
        id: "p-4",
        number: "04",
        title: { fr: "Mémorisation du Coran", ar: "تحفيظ القرآن الكريم" },
        description: {
          fr: "Cercles gratuits. Les petits (6–12 ans) le samedi et le mercredi. Les jeunes (13–20 ans) le dimanche et le jeudi. Inscription le mardi matin.",
          ar: "حلقات مجانية. الصغار (6–12 سنة) يومي السبت والأربعاء. الشباب (13–20 سنة) يومي الأحد والخميس. التسجيل صباح الثلاثاء.",
        },
        order: 4,
      },
    ],

    actions: [
      {
        id: "act-familles",
        slug: "familles",
        category: { fr: "Familles", ar: "الأسر" },
        title: { fr: "Aide aux familles pauvres", ar: "دعم الأسر المعوزة" },
        summary: {
          fr: "Nourriture, loyer, soins et une visite à la maison. Nous revenons, nous ne déposons pas un colis et nous partons.",
          ar: "غذاء وكراء وعلاج وزيارة منزلية. نعود للمتابعة، ولا نكتفي بوضع القفة والمغادرة.",
        },
        intro: {
          fr: "Une famille nous appelle, ou elle vient le mardi matin au local, sans rendez-vous. Un travailleur social écoute, note ce qui manque vraiment, puis revient à la maison. L’aide peut être un panier, une part de loyer, des médicaments, ou de l’aide pour un papier. La même personne suit la famille, pour qu’elle n’ait pas à tout raconter une deuxième fois.",
          ar: "تتصل بنا الأسرة أو تأتي صباح الثلاثاء إلى المقر دون موعد. يستمع إليها المساعد الاجتماعي، ويدوّن الاحتياجات الفعلية، ثم يزور البيت. تشمل المساعدة القفة أو جزءاً من الكراء أو الأدوية أو المواكبة الإدارية.",
        },
        bullets: [
          {
            fr: "Paniers préparés avec les épiceries du quartier : huile, lentilles, riz, sucre, thé, lait et pain. Nous refusons les produits abîmés.",
            ar: "قفف تُجهّز مع بقالات الحي: زيت وعدس وأرز وسكر وشاي وحليب وخبز بجودة سليمة.",
          },
          {
            fr: "Aide au loyer, une fois ou deux, payée au propriétaire. Le but est d’éviter une expulsion pendant que la famille se stabilise.",
            ar: "مساهمة في الكراء تُدفع مباشرة للمالك لتفادي الإفراغ إلى حين استقرار الأسرة.",
          },
          {
            fr: "Orientation vers un médecin, aide pour les médicaments, et accompagnement aux guichets (école, commune, académie).",
            ar: "توجيه طبي، مساعدة في اقتناء الأدوية، ومرافقة في الإجراءات الإدارية.",
          },
          {
            fr: "Visite à domicile par le même référent. Il note ce qui a changé et fixe le rendez-vous suivant avant de partir.",
            ar: "زيارة منزلية من نفس المشرف، الذي يسجل التقدم ويحدد الموعد القادم قبل المغادرة.",
          },
        ],
        story: {
          fr: "À Aïn Sebaâ, Salma élève trois enfants. Son travail de ménage n’est pas régulier. Le premier mardi, le panier a rempli la cuisine. La semaine d’après, nous avons payé deux mois de loyer au propriétaire et inscrit le plus jeune à l’école. Elle a un prénom, un référent, et nous revenons la voir.",
          ar: "في عين السبع، تربي سلمى ثلاثة أطفال. في الثلاثاء الأول ملأت القفة المطبخ، وفي الأسبوع الموالي سددنا شهرين من الكراء للمالك وسجلنا الصغير في المدرسة.",
        },
        image: "/photos/paniers.jpg",
        imageAlt: {
          fr: "Un panier alimentaire composé de pain, d'huile, de lentilles et d'oranges.",
          ar: "قفة غذائية تضم خبزاً وزيتاً وعدساً وبرتقالاً.",
        },
        monthlyGoalMad: 85000,
        published: true,
        order: 1,
        updatedAt: NOW,
      },
      {
        id: "act-orphelins",
        slug: "orphelins",
        category: { fr: "Orphelins", ar: "الأيتام" },
        title: { fr: "Parrainage des orphelins", ar: "كفالة الأيتام" },
        summary: {
          fr: "Chaque mois : l’école, la santé, et un adulte de l’association qui demande des nouvelles de l’enfant.",
          ar: "كل شهر: المدرسة، الصحة، ومشرف من الجمعية يطمئن على أحوال الطفل.",
        },
        intro: {
          fr: "Un orphelin a besoin de choses simples : un cartable, des lunettes si nécessaire, le repas de midi, un médecin quand il est malade, et quelqu’un qui le suit jusqu’à une formation ou un premier travail. Nous ne publions ni photo ni adresse de l’enfant. Le parrain reçoit deux nouvelles par an, écrites par le référent, pas par l’enfant.",
          ar: "يحتاج اليتيم إلى أمور بسيطة: محفظة، نظارات إن لزم الأمر، وجبة غذاء، طبيب عند المرض، ومن يتابعه حتى التكوين أو أول عمل. لا ننشر صور الأطفال ولا عناوينهم حمايةً لكرامتهم.",
        },
        bullets: [
          {
            fr: "Un montant fixe chaque mois : école, transport, fournitures, et parfois des lunettes ou un soin.",
            ar: "مبلغ شهري ثابت يغطي التمدرس والنقل واللوازم والعلاج عند الحاجة.",
          },
          {
            fr: "Un référent de l’association, différent du parrain, pour protéger l’enfant.",
            ar: "مشرف خاص من الجمعية يضمن حماية الطفل وخصوصيته.",
          },
          {
            fr: "Deux lettres par an : l’école, la santé, ce qui avance. Pas de photo qui permet de reconnaître l’enfant.",
            ar: "رسالتان سنوياً حول الدراسة والصحة والتقدم، دون أي صور تُظهر هوية الطفل.",
          },
          {
            fr: "L’enfant peut rejoindre gratuitement le cercle de Coran des petits ou des jeunes, s’il le souhaite.",
            ar: "إمكانية الالتحاق المجاني بحلقات تحفيظ القرآن الكريم حسب رغبة الطفل.",
          },
        ],
        story: {
          fr: "Les prénoms sur le site sont changés. Les photos montrent nos ateliers, pas les enfants parrainés. Le parrainage reste un lien utile : de l’argent pour l’école et la santé, et un adulte qui ne disparaît pas.",
          ar: "الأسماء على الموقع مستعارة والصور خاصة بورشاتنا فقط. تبقى الكفالة سنداً عملياً للدراسة والصحة ووجود مشرف لا يغيب.",
        },
        image: "/photos/classe.jpg",
        imageAlt: {
          fr: "Une enseignante et des enfants concentrés autour de cahiers dans une salle claire.",
          ar: "أستاذة وأطفال يركزون حول دفاترهم في قاعة مضيئة.",
        },
        monthlyGoalMad: 120000,
        published: true,
        order: 2,
        updatedAt: NOW,
      },
      {
        id: "act-urgences",
        slug: "urgences",
        category: { fr: "Urgences", ar: "الطوارئ" },
        title: { fr: "Aide aux familles sinistrées", ar: "إغاثة الأسر المتضررة" },
        summary: {
          fr: "Séisme, inondation ou incendie : nous arrivons avec l’essentiel, puis nous restons pour le logement et l’école.",
          ar: "زلزال أو فيضان أو حريق: نصل بالأساسيات ثم نبقى للمساعدة في السكن والمدرسة.",
        },
        intro: {
          fr: "Quand l’eau monte, que la terre tremble ou qu’un incendie détruit une maison, la famille perd d’un coup le lit, les papiers et le repas du soir. Notre équipe part avec des kits déjà prêts. Ensuite nous cherchons un toit pour quelques semaines, nous aidons à refaire les papiers, et nous inscrivons les enfants dans une école proche.",
          ar: "حين ترتفع المياه أو تضرب هزة أرضية أو يلتهم حريق منزلاً، تفقد الأسرة كل شيء دفعة واحدة. ينطلق فريقنا بحقائب جاهزة، ثم نؤمن مأوى مؤقتاً ونساعد في الوثائق وعودة الأطفال للدراسة.",
        },
        bullets: [
          {
            fr: "Kit pour les 72 premières heures : eau, couverture, savon, lampe, et une pochette pour garder les papiers au sec.",
            ar: "حقيبة الساعات 72 الأولى: ماء، غطاء، صابون، مصباح، وحافظة لحماية الوثائق.",
          },
          {
            fr: "Un lit chez des proches que nous aidons (matelas, repas, essence), ou un logement temporaire le temps que la maison sèche.",
            ar: "إيواء مؤقت لدى أقارب مع دعم الأفرشة والوجبات، أو كراء مسكن مؤقت.",
          },
          {
            fr: "Petites réparations, et aide pour remplacer la carte d’identité et les actes perdus.",
            ar: "إصلاحات بسيطة ومساعدة في استخراج الوثائق المفقودة.",
          },
          {
            fr: "Inscription des enfants déplacés dans une classe, pour qu’ils ne restent pas des mois sans école.",
            ar: "تسجيل الأطفال المتضررين في أقرب مدرسة لتفادي الانقطاع الدراسي.",
          },
        ],
        story: {
          fr: "Après les inondations dans le Souss, 18 familles avaient un toit en 48 heures. Trois semaines plus tard, 11 enfants étaient de retour en classe. L’aide d’urgence ne s’arrête pas au camion.",
          ar: "بعد فيضانات سوس، حصلت 18 أسرة على مأوى خلال 48 ساعة، وبعد ثلاثة أسابيع عاد 11 طفلاً إلى الفصول الدراسية.",
        },
        image: "/photos/urgence.jpg",
        imageAlt: {
          fr: "Des bénévoles déchargent couvertures et jerricans devant des maisons rurales.",
          ar: "متطوعون ينزلون أغطية وخزانات مياه أمام منازل قروية.",
        },
        monthlyGoalMad: 65000,
        published: true,
        order: 3,
        updatedAt: NOW,
      },
      {
        id: "act-durable",
        slug: "durable",
        category: { fr: "Durée", ar: "الاستدامة" },
        title: { fr: "École, santé et logement", ar: "المدرسة، الصحة والسكن" },
        summary: {
          fr: "Quand le panier ne suffit plus : inscrire l’enfant, soigner, et rendre le logement habitable.",
          ar: "حين لا تكفي القفة: تسجيل الطفل، توفير العلاج، وإصلاح المسكن ليصبح لائقاً.",
        },
        intro: {
          fr: "Certaines familles n’ont pas besoin d’un grand geste. Elles ont besoin que trois choses tiennent en même temps : l’école de l’enfant, un soin, et un toit qui ne fuit pas. C’est un travail lent. Nous le faisons avec les parents, en darija, et en français quand le dossier l’exige.",
          ar: "تحتاج بعض الأسر إلى استقرار ثلاثة أمور معاً: مدرسة الطفل، العلاج الطبي، وسقف لا يتسرب منه الماء. نعمل على ذلك بتدرج وبشراكة مع الآباء.",
        },
        bullets: [
          {
            fr: "Rentrée : cartable complet, blouse, frais d’inscription, et lecture de la liste de l’école une par une.",
            ar: "الدخول المدرسي: محفظة كاملة، وزرة، ومستلزمات مطابقة للائحة كل مدرسة.",
          },
          {
            fr: "Soins avec des cabinets et des pharmacies partenaires. Nous payons l’ordonnance, pas une promesse.",
            ar: "علاجات بشراكة مع عيادات وصيدليات لتغطية الوصفات الطبية فعلياً.",
          },
          {
            fr: "Petites réparations du logement : toit, fenêtre, humidité. Un enfant dort mieux dans une pièce saine.",
            ar: "ترميمات أساسية للمنزل: السقف والنوافذ والرطوبة لبيئة صحية للأطفال.",
          },
          {
            fr: "Ateliers simples sur le budget familial et les papiers administratifs, en darija et en français.",
            ar: "ورشات مبسطة حول ميزانية الأسرة وتنظيم الوثائق الإدارية.",
          },
        ],
        story: {
          fr: "Un toit réparé vaut mieux qu’une promesse. Quand la pièce est saine, les enfants dorment. L’aide suivante peut alors servir à l’école ou aux soins, et non plus seulement à colmater.",
          ar: "سقف مرمّم خير من ألف وعد. حين تكون الغرفة صحية ينام الأطفال بارتياح ويتوجه الدعم بعدها إلى الدراسة والصحة.",
        },
        image: "/photos/foyer.jpg",
        imageAlt: {
          fr: "Un père et deux enfants entrent dans un logement simple, une couverture dans les bras.",
          ar: "أب وطفلاه يدخلون منزلاً بسيطاً وهم يحملون غطاءً.",
        },
        monthlyGoalMad: 55000,
        published: true,
        order: 4,
        updatedAt: NOW,
      },
      {
        id: "act-coran",
        slug: "coran",
        category: { fr: "Coran", ar: "القرآن" },
        title: { fr: "Mémorisation du Coran", ar: "تحفيظ القرآن الكريم" },
        summary: {
          fr: "Des cercles gratuits pour les petits et les jeunes : lire, mémoriser, réviser, dans un cadre calme.",
          ar: "حلقات مجانية للصغار والشباب: تلاوة وحفظ ومراجعة في جو هادئ.",
        },
        intro: {
          fr: "Le cercle est ouvert aux enfants et aux jeunes du quartier, en priorité aux orphelins et aux enfants des familles que nous accompagnons. C’est gratuit. Les groupes sont petits. Un enseignant ou une enseignante qui a mémorisé le Coran guide la séance, toujours avec un deuxième adulte présent. Nous ne publions pas le visage des enfants.",
          ar: "الحلقات مفتوحة لأطفال وشباب الحي، مع أولوية للأيتام وأبناء الأسر المتابعة. وهي مجانية بالكامل في مجموعات صغيرة بإشراف حفظة للقرآن وحضور مرافق ثانٍ دائماً.",
        },
        bullets: [
          {
            fr: "Les petits, de 6 à 12 ans : samedi de 9 h à 11 h, et mercredi de 16 h 30 à 18 h. Courtes sourates, bases du tajwid et bonnes manières en petit groupe de 8 à 12.",
            ar: "الصغار (6 إلى 12 سنة): السبت من 9 إلى 11 صباحاً والأربعاء من 16:30 إلى 18:00.",
          },
          {
            fr: "Les jeunes, de 13 à 20 ans : dimanche de 9 h à 12 h, et jeudi de 18 h à 19 h 30. Progression à leur rythme et révision régulière.",
            ar: "الشباب (13 إلى 20 سنة): الأحد من 9 إلى 12 والخميس من 18:00 إلى 19:30.",
          },
          {
            fr: "Chaque élève reçoit un mushaf, un cahier et un goûter. Si le trajet est trop cher, nous aidons pour le transport.",
            ar: "يحصل كل تلميذ على مصحف ودفتر ووجبة خفيفة، مع دعم التنقل عند الحاجة.",
          },
          {
            fr: "Inscription le mardi matin au local avec un parent et un extrait d’acte de naissance. Rencontre mensuelle avec les parents.",
            ar: "التسجيل صباح الثلاثاء بالمقر رفقة ولي الأمر ونسخة من عقد الازدياد، مع لقاء شهري مع الأسر.",
          },
        ],
        story: {
          fr: "Aujourd’hui, 90 enfants et 40 jeunes suivent les cercles, au local de Bourgogne et dans deux salles prêtées par le quartier. On n’y court pas après un record. On répète, on révise, et on revient la semaine suivante.",
          ar: "يتابع حالياً 90 طفلاً و40 شاباً الحلقات في مقر بورغون وقاعتين بالحي. لا نبحث عن أرقام قياسية، بل عن الثبات والمراجعة الهادئة.",
        },
        image: "/photos/coran.jpg",
        imageAlt: {
          fr: "Des enfants et des jeunes assis en cercle, un Coran ouvert devant eux, avec une enseignante.",
          ar: "أطفال وشباب جالسون في حلقة لتحفيظ القرآن مع أستاذتهم.",
        },
        monthlyGoalMad: 30000,
        published: true,
        order: 5,
        updatedAt: NOW,
      },
    ],

    news: [
      {
        id: "news-souss",
        slug: "cellule-souss",
        category: { fr: "Urgence", ar: "طوارئ" },
        date: "2026-03-03",
        title: {
          fr: "Inondations dans le Souss : ce qui a été fait",
          ar: "فيضانات سوس: حصيلة التدخل الميداني",
        },
        excerpt: {
          fr: "48 heures après la crue, 18 familles avaient un toit. Voici le détail, sans mise en scène.",
          ar: "بعد 48 ساعة من الفيضان، أُويت 18 أسرة. إليكم التفاصيل بكل شفافية.",
        },
        paragraphs: [
          {
            fr: "L’équipe est partie avec des kits déjà prêts : eau, couvertures, savon, lampe, et les numéros utiles dans une pochette plastique. Sur place, le premier travail a été de compter les personnes et de noter les maisons touchées. Nous n’avons pas publié de photos des familles.",
            ar: "انطلق الفريق بحقائب طوارئ جاهزة تضم الماء والأغطية والصابون والمصابيح والأرقام الضرورية. في الميدان بدأنا بإحصاء الأسر والمنازل المتضررة دون نشر أي صور للعائلات.",
          },
          {
            fr: "11 familles ont été accueillies par des proches. Nous les avons aidés avec des matelas, des repas et de l’essence. 7 autres familles ont eu un logement temporaire le temps que les murs sèchent.",
            ar: "استُقبلت 11 أسرة لدى أقاربها، وساعدناهم بالأفرشة والوجبات والوقود، بينما وفّرنا سكناً مؤقتاً لـ 7 أسر أخرى ريثما تجف منازلهم.",
          },
          {
            fr: "Trois semaines plus tard, 11 enfants avaient retrouvé une classe. C’est ce chiffre que nous gardons, plus que le nombre de camions.",
            ar: "بعد ثلاثة أسابيع، عاد 11 طفلاً إلى مقاعد الدراسة. هذا هو الرقم الأهم بالنسبة لنا.",
          },
        ],
        image: "/photos/urgence.jpg",
        imageAlt: {
          fr: "Bénévoles déchargeant des couvertures et des réserves d'eau.",
          ar: "متطوعون ينزلون أغطية واحتياطيات ماء.",
        },
        featured: false,
        published: true,
        updatedAt: NOW,
      },
      {
        id: "news-coran",
        slug: "cercles-coran",
        category: { fr: "Éducation", ar: "تعليم" },
        date: "2026-02-14",
        title: {
          fr: "Cercles de Coran : 90 enfants et 40 jeunes",
          ar: "حلقات القرآن الكريم: 90 طفلاً و40 شاباً",
        },
        excerpt: {
          fr: "Deux groupes, des horaires fixes, et c’est gratuit. Les petits le samedi, les jeunes le dimanche. Voici comment s’inscrire.",
          ar: "مجموعتان بأوقات قارة ومجانية. الصغار يوم السبت والشباب يوم الأحد. هكذا يتم التسجيل.",
        },
        paragraphs: [
          {
            fr: "Les cercles ont lieu au local de Bourgogne et dans deux salles prêtées par le quartier. Les petits, de 6 à 12 ans, viennent le samedi de 9 h à 11 h et le mercredi de 16 h 30 à 18 h. Ils apprennent les sourates courtes, les règles simples du tajwid, et ils révisent ensemble.",
            ar: "تُقام الحلقات بمقر بورغون وفي قاعتين مستعارتين بالحي. يحضر الصغار (6–12 سنة) يومي السبت والأربعاء لتعلم قصار السور ومبادئ التجويد والمراجعة الجماعية.",
          },
          {
            fr: "Les jeunes, de 13 à 20 ans, viennent le dimanche de 9 h à 12 h et le jeudi de 18 h à 19 h 30. Chacun avance à son rythme. Certains visent quelques juz’, d’autres une mémorisation complète. Un enseignant suit le cahier de révision, et un deuxième adulte est toujours dans la salle.",
            ar: "أما الشباب (13–20 سنة) فيحضرون يومي الأحد والخميس، ويتقدم كل واحد حسب وتيرته مع متابعة دفتر المراجعة وحضور مرافق ثانٍ دائماً.",
          },
          {
            fr: "L’inscription est gratuite. Priorité aux orphelins et aux enfants des familles accompagnées, puis aux autres enfants du quartier s’il reste de la place. Il faut venir le mardi matin avec un parent et un extrait d’acte de naissance. Chaque élève reçoit un mushaf, un cahier et un goûter.",
            ar: "التسجيل مجاني صباح كل ثلاثاء رفقة ولي الأمر ونسخة من عقد الازدياد، مع أولوية للأيتام وأبناء الأسر المتابعة.",
          },
        ],
        image: "/photos/coran.jpg",
        imageAlt: {
          fr: "Enfants et jeunes en cercle de mémorisation, Coran ouvert, lumière du matin.",
          ar: "أطفال وشباب في حلقة تحفيظ القرآن في نور الصباح.",
        },
        featured: true,
        published: true,
        updatedAt: NOW,
      },
      {
        id: "news-rapport",
        slug: "rapport-2025",
        category: { fr: "Transparence", ar: "الشفافية" },
        date: "2026-01-20",
        title: {
          fr: "Où va 1 dirham : le rapport 2025",
          ar: "أين يذهب كل درهم: تقرير سنة 2025",
        },
        excerpt: {
          fr: "81 % de l’argent est allé directement aux familles. Voici la répartition, en mots simples.",
          ar: "81٪ من التبرعات وصلت مباشرة إلى الأسر. إليكم التوزيع بلغة مبسطة.",
        },
        paragraphs: [
          {
            fr: "En 2025, Dar Al Karama a suivi 640 familles de façon régulière, en plus des aides ponctuelles. Le budget n’est pas un secret. Il est lu à l’assemblée générale, et résumé ici.",
            ar: "في سنة 2025، واكبت دار الكرامة 640 أسرة بانتظام إلى جانب المساعدات الظرفية. الميزانية ليست سراً وتُتلى في الجمع العام.",
          },
          {
            fr: "81 % de l’argent a payé l’aide directe : nourriture, loyers, école, santé, kits d’urgence et cercles de Coran. 12 % a payé le terrain : essence, stockage et téléphones des référents. 7 % a payé le fonctionnement : loyer du local, comptabilité et assurance des bénévoles.",
            ar: "خصصنا 81٪ للدعم المباشر للأسر، و12٪ لمصاريف الميدان والتنقل والتخزين، و7٪ للتسيير وكراء المقر والتأمين والمحاسبة.",
          },
          {
            fr: "Aucun membre du bureau n’est payé. Les deux salaires de l’association sont ceux des deux travailleuses sociales à temps plein. Le rapport complet se lit au local, sur rendez-vous.",
            ar: "لا يتقاضى أي عضو بالمكتب أجراً. الأجران الوحيدان يخصان المساعدتين الاجتماعيتين المتفرغتين.",
          },
        ],
        image: "/photos/visite.jpg",
        imageAlt: {
          fr: "Une visite à domicile, carnet ouvert, lumière naturelle.",
          ar: "زيارة منزلية ودفتر متابعة في ضوء طبيعي.",
        },
        featured: false,
        published: true,
        updatedAt: NOW,
      },
      {
        id: "news-paniers",
        slug: "paniers-hiver",
        category: { fr: "Terrain", ar: "الميدان" },
        date: "2025-11-12",
        title: {
          fr: "1 200 paniers avant les pluies",
          ar: "توزيع 1200 قفة قبل موسم الأمطار",
        },
        excerpt: {
          fr: "À Hay Mohammadi et à Aïn Sebaâ, les épiceries du quartier ont préparé les paniers avec nous. Chaque famille avait un horaire.",
          ar: "في الحي المحمدي وعين السبع، أعدت بقالات الحي القفف معنا وفق مواعيد منظمة لكل أسرة.",
        },
        paragraphs: [
          {
            fr: "La distribution d’hiver a duré quatre matinées. Personne n’a fait la queue sous la pluie : chaque famille avait un horaire et un nom. On a pris le temps de demander ce qui manquait vraiment. Parfois c’était l’huile, parfois les couches, parfois seulement quelqu’un à qui parler.",
            ar: "استمر التوزيع أربعة صباحات دون أي طوابير تحت المطر: لكل أسرة موعد محدد واستقبال محترم.",
          },
          {
            fr: "Les produits viennent des épiceries du quartier et d’une coopérative d’huile d’olive. Un panier contient en général de l’huile, des lentilles, du riz, du sucre, du thé, du lait et du pain. Nous ne mettons pas de produits abîmés.",
            ar: "تأتي المنتجات من بقالات الحي وتعاونية لزيت الزيتون لضمان جودة كاملة ودعم الاقتصاد المحلي.",
          },
          {
            fr: "140 familles ont aussi été orientées vers l’aide au loyer de décembre. Le panier ouvre la porte. Le suivi, lui, continue après.",
            ar: "تم أيضاً توجيه 140 أسرة للاستفادة من دعم الكراء. القفة تفتح الباب، والمتابعة تستمر بعدها.",
          },
        ],
        image: "/photos/paniers.jpg",
        imageAlt: {
          fr: "Composition d'un panier alimentaire sur une table en bois.",
          ar: "مكونات قفة غذائية على طاولة خشبية.",
        },
        featured: false,
        published: true,
        updatedAt: NOW,
      },
      {
        id: "news-rentree",
        slug: "rentree-solidaire",
        category: { fr: "Éducation", ar: "تعليم" },
        date: "2025-09-08",
        title: {
          fr: "Rentrée : 180 cartables, et les inscriptions aussi",
          ar: "الدخول المدرسي: 180 محفظة ومرافقة في التسجيل",
        },
        excerpt: {
          fr: "Un cartable ne sert à rien si l’enfant n’est pas inscrit. Cette année, des bénévoles ont fait la queue avec les parents.",
          ar: "لا تفيد المحفظة إن لم يُسجل الطفل في المدرسة. هذا العام رافق المتطوعون الآباء في إجراءات التسجيل.",
        },
        paragraphs: [
          {
            fr: "La rentrée a équipé 180 enfants : cahiers, stylos, blouse, et pour 40 d’entre eux une paire de lunettes. Nous avons lu la liste de chaque école, au lieu de recopier celle de l’an dernier.",
            ar: "جهّزنا 180 طفلاً بالدفاتر والأقلام والوزرات، مع نظارات طبية لـ 40 منهم، وفق لوائح كل مدرسة بدقة.",
          },
          {
            fr: "Le plus long n’a pas été l’achat. C’étaient les actes de naissance, les certificats de départ, et les files de l’académie. Des bénévoles et d’anciens enseignants ont suivi 62 dossiers avec les parents.",
            ar: "ساعد متطوعون وأساتذة متقاعدون في متابعة 62 ملف تسجيل إداري رفقة الآباء.",
          },
          {
            fr: "En octobre, le soutien scolaire du mercredi a repris dans deux salles prêtées par une école du quartier. On y fait les devoirs, simplement, de 16 h 30 à 18 h. Les plus jeunes peuvent enchaîner avec le cercle de Coran.",
            ar: "في أكتوبر انطلق الدعم المدرسي كل أربعاء في قاعتين بالحي لمراجعة الدروس بهدوء.",
          },
        ],
        image: "/photos/classe.jpg",
        imageAlt: {
          fr: "Des enfants en classe, cahiers ouverts, lumière de fenêtre.",
          ar: "أطفال داخل قاعة الدراسة ودفاترهم مفتوحة.",
        },
        featured: false,
        published: true,
        updatedAt: NOW,
      },
    ],

    team: [
      {
        id: "team-1",
        name: { fr: "Milouda", ar: "ميلودة" },
        role: { fr: "Présidente", ar: "الرئيسة" },
        bio: {
          fr: "Travailleuse sociale. Elle a ouvert le local en 2014, après dix ans dans un centre d'hébergement.",
          ar: "مساعدة اجتماعية. افتتحت المقر سنة 2014 بعد عشر سنوات من العمل في مركز إيواء.",
        },
        order: 1,
      },
      {
        id: "team-2",
        name: { fr: "Youssef", ar: "يوسف" },
        role: { fr: "Trésorier", ar: "أمين المال" },
        bio: {
          fr: "Tient les comptes publiables et refuse tout don dont l'origine n'est pas claire.",
          ar: "يشرف على الحسابات المنشورة ويرفض أي تبرع غير واضح المصدر.",
        },
        order: 2,
      },
      {
        id: "team-3",
        name: { fr: "Amina", ar: "أمينة" },
        role: { fr: "Pôle orphelins", ar: "قطب الأيتام" },
        bio: {
          fr: "Enseignante. Elle relie chaque enfant à un référent, jamais à une vitrine.",
          ar: "أستاذة. تربط كل طفل بمشرف خاص بعيداً عن أي استعراض.",
        },
        order: 3,
      },
      {
        id: "team-4",
        name: { fr: "Omar", ar: "عمر" },
        role: { fr: "Cellule urgence", ar: "خلية الطوارئ" },
        bio: {
          fr: "Logisticien bénévole. Les kits sont prêts avant que la météo ne tourne.",
          ar: "متطوع لوجستيكي. يحضّر حقائب الإغاثة قبل أي تقلبات جوية.",
        },
        order: 4,
      },
      {
        id: "team-5",
        name: { fr: "Khadija", ar: "خديجة" },
        role: { fr: "Cercles de Coran", ar: "حلقات القرآن" },
        bio: {
          fr: "Elle a mémorisé le Coran. Elle guide le groupe des petits le samedi et suit le cahier de chaque enfant.",
          ar: "حافظة للقرآن الكريم. تؤطر مجموعة الصغار يوم السبت وتتابع دفتر كل طفل.",
        },
        order: 5,
      },
    ],

    testimonials: [
      {
        id: "test-1",
        quote: {
          fr: "Le panier n'est pas arrivé comme une aumône. Quelqu'un s'est assis, a écouté, et le loyer du mois a été réglé au propriétaire.",
          ar: "لم تصل القفة كصدقة عابرة. جلس أحدهم معنا واستمع إلينا، وتم تسديد كراء الشهر للمالك بكل احترام.",
        },
        author: "Salma B.",
        role: { fr: "Mère de trois enfants, Aïn Sebaâ", ar: "أم لثلاثة أطفال، عين السبع" },
        image: "/photos/temoin-salma.jpg",
        featured: true,
        order: 1,
      },
      {
        id: "test-2",
        quote: {
          fr: "Je ne sauve personne. Je paie des cahiers, des lunettes, et je reçois une lettre deux fois par an. C'est concret, et ça me suffit.",
          ar: "أدفع ثمن الدفاتر والنظارات وأتوصل برسالة مرتين في السنة. عمل ملموس وواضح، وهذا يكفيني.",
        },
        author: "Karim E.",
        role: { fr: "Parrain depuis 2021", ar: "كفيل منذ 2021" },
        image: "/photos/temoin-karim.jpg",
        featured: false,
        order: 2,
      },
      {
        id: "test-3",
        quote: {
          fr: "La nuit de l'inondation, ils étaient là avant les guichets. Des couvertures, de l'eau, puis un toit pour trois semaines.",
          ar: "ليلة الفيضان كانوا حاضرين بالأغطية والماء، ثم وفروا لنا مأوى لثلاثة أسابيع.",
        },
        author: "Hassan M.",
        role: { fr: "Père de famille, région de Taroudant", ar: "أب لأسرة، إقليم تارودانت" },
        image: "/photos/temoin-hassan.jpg",
        featured: false,
        order: 3,
      },
      {
        id: "test-4",
        quote: {
          fr: "Mon fils de 8 ans va au cercle le samedi. Il rentre avec une nouvelle sourate et un cahier signé. C’est gratuit, et l’enseignante m’explique où il en est.",
          ar: "يذهب ابني ذو الثماني سنوات إلى الحلقة يوم السبت، ويعود بسورة جديدة ودفتر موقّع، وكل ذلك مجاناً.",
        },
        author: "Fatima Z.",
        role: { fr: "Mère d’un élève du cercle des petits, Bourgogne", ar: "والدة تلميذ في حلقة الصغار، بورغون" },
        image: "/photos/temoin-fatima.jpg",
        featured: false,
        order: 4,
      },
    ],

    partners: [
      { id: "part-1", name: { fr: "Fondation Cèdre", ar: "مؤسسة الأرز" }, type: { fr: "Mécénat", ar: "رعاية" }, order: 1 },
      { id: "part-2", name: { fr: "Coopérative Zitoun", ar: "تعاونية زيتون" }, type: { fr: "Alimentation", ar: "تغذية" }, order: 2 },
      { id: "part-3", name: { fr: "Atelier Noun", ar: "ورشة نون" }, type: { fr: "Éducation", ar: "تعليم" }, order: 3 },
      { id: "part-4", name: { fr: "Officines associées", ar: "صيدليات شريكة" }, type: { fr: "Santé", ar: "صحة" }, order: 4 },
      { id: "part-5", name: { fr: "Imprimerie du Port", ar: "مطبعة الميناء" }, type: { fr: "Logistique", ar: "لوجستيك" }, order: 5 },
      { id: "part-6", name: { fr: "Épiceries de quartier", ar: "بقالات الحي" }, type: { fr: "Solidarité locale", ar: "تضامن محلي" }, order: 6 },
    ],

    children: [
      {
        id: "ch-1",
        pseudonym: { fr: "Yasmine", ar: "ياسمين" },
        age: 8,
        grade: { fr: "CE2", ar: "الثالث ابتدائي" },
        city: { fr: "Casablanca", ar: "الدار البيضاء" },
        monthlyMad: 350,
        status: "disponible",
        note: {
          fr: "Aime la lecture et suit le cercle de Coran du samedi. Besoin : fournitures, transport et goûter.",
          ar: "تحب القراءة وتتابع حلقة القرآن يوم السبت. الاحتياجات: اللوازم والنقل.",
        },
        quranCircle: true,
        updatedAt: NOW,
      },
      {
        id: "ch-2",
        pseudonym: { fr: "Adam", ar: "آدم" },
        age: 11,
        grade: { fr: "CM2", ar: "السادس ابتدائي" },
        city: { fr: "Casablanca", ar: "الدار البيضاء" },
        monthlyMad: 400,
        status: "disponible",
        note: {
          fr: "Élève sérieux, besoin d’une paire de lunettes et d’un soutien scolaire le mercredi.",
          ar: "تلميذ مجتهد يحتاج نظارات طبية وحصص دعم مدرسي يوم الأربعاء.",
        },
        quranCircle: true,
        updatedAt: NOW,
      },
      {
        id: "ch-3",
        pseudonym: { fr: "Lina", ar: "لينة" },
        age: 7,
        grade: { fr: "CP", ar: "الأول ابتدائي" },
        city: { fr: "Rabat — Salé", ar: "الرباط — سلا" },
        monthlyMad: 300,
        status: "disponible",
        note: {
          fr: "Première rentrée accompagnée par la référente. Besoin : cartable, blouse et repas de midi.",
          ar: "أول سنة دراسية بمواكبة المشرفة. الاحتياجات: محفظة ووزرة ووجبات غذاء.",
        },
        quranCircle: false,
        updatedAt: NOW,
      },
      {
        id: "ch-4",
        pseudonym: { fr: "Bilal", ar: "بلال" },
        age: 14,
        grade: { fr: "3e collège", ar: "الثالثة إعدادي" },
        city: { fr: "Marrakech — Haouz", ar: "مراكش — الحوز" },
        monthlyMad: 500,
        status: "en_cours",
        note: {
          fr: "Famille accompagnée après le séisme. Transport quotidien vers le collège et manuels scolaires.",
          ar: "أسرة متابَعة بعد الزلزال. يحتاج نقلاً مدرسياً وكتباً.",
        },
        quranCircle: true,
        updatedAt: NOW,
      },
      {
        id: "ch-5",
        pseudonym: { fr: "Nour", ar: "نور" },
        age: 9,
        grade: { fr: "CE3", ar: "الرابع ابتدائي" },
        city: { fr: "Fès", ar: "فاس" },
        monthlyMad: 350,
        status: "parraine",
        note: {
          fr: "Actuellement parrainée. Suivi scolaire et médical assuré chaque trimestre.",
          ar: "مكفولة حالياً مع متابعة دراسية وطبية فصلية.",
        },
        quranCircle: false,
        updatedAt: NOW,
      },
      {
        id: "ch-6",
        pseudonym: { fr: "Hamza", ar: "حمزة" },
        age: 16,
        grade: { fr: "1re lycée", ar: "الأولى ثانوي" },
        city: { fr: "Souss", ar: "سوس" },
        monthlyMad: 550,
        status: "disponible",
        note: {
          fr: "Souhaite suivre une filière technique après le bac. Besoin : internat partiel et fournitures.",
          ar: "يطمح لتكوين تقني بعد البكالوريا. يحتاج مساهمة في الداخلية واللوازم.",
        },
        quranCircle: true,
        updatedAt: NOW,
      },
    ],

    transparency: [
      {
        id: "tr-1",
        label: { fr: "Actions directes", ar: "الدعم المباشر" },
        description: {
          fr: "Paniers, loyers, école, soins, kits, cercles de Coran",
          ar: "قفف، كراء، مدرسة، علاج، حقائب طوارئ، حلقات القرآن",
        },
        percentage: 81,
        color: "#24382e",
        order: 1,
      },
      {
        id: "tr-2",
        label: { fr: "Terrain", ar: "العمل الميداني" },
        description: {
          fr: "Carburant, stockage, liaisons des référents",
          ar: "الوقود، التخزين، وتنقل المشرفين",
        },
        percentage: 12,
        color: "#a6844a",
        order: 2,
      },
      {
        id: "tr-3",
        label: { fr: "Fonctionnement", ar: "التسيير" },
        description: {
          fr: "Local, comptabilité, assurances",
          ar: "كراء المقر، المحاسبة، والتأمين",
        },
        percentage: 7,
        color: "#8d3b2e",
        order: 3,
      },
    ],

    milestones: [
      {
        id: "ms-1",
        year: "2014",
        description: {
          fr: "Ouverture du local à Bourgogne. Trois soirs par semaine, avec des voisins.",
          ar: "افتتاح المقر في حي بورغون. ثلاث أمسيات أسبوعياً بمشاركة الجيران.",
        },
        order: 1,
      },
      {
        id: "ms-2",
        year: "2017",
        description: {
          fr: "Premier parrainage : 40 enfants. Chacun a un adulte référent.",
          ar: "أول برنامج كفالة لـ 40 طفلاً، ولكل طفل مشرف راشد خاص.",
        },
        order: 2,
      },
      {
        id: "ms-3",
        year: "2019",
        description: {
          fr: "Ouverture des cercles de Coran : les petits le samedi, les jeunes le dimanche. C’est gratuit.",
          ar: "انطلاق حلقات تحفيظ القرآن المجانية للصغار يوم السبت والشباب يوم الأحد.",
        },
        order: 3,
      },
      {
        id: "ms-4",
        year: "2020",
        description: {
          fr: "Paniers et loyers pendant les mois sans travail. La visite à la maison devient la règle.",
          ar: "دعم القفف والكراء خلال أشهر التوقف، وأصبحت الزيارة المنزلية قاعدة أساسية.",
        },
        order: 4,
      },
      {
        id: "ms-5",
        year: "2023",
        description: {
          fr: "Équipe urgence permanente : kits prêts, logement temporaire, retour à l’école.",
          ar: "إحداث خلية طوارئ دائمة: حقائب جاهزة، إيواء مؤقت وعودة للمدرسة.",
        },
        order: 5,
      },
      {
        id: "ms-6",
        year: "2025",
        description: {
          fr: "640 familles suivies dans l’année. Le rapport financier est lu en assemblée.",
          ar: "مواكبة 640 أسرة خلال السنة وتلاوة التقرير المالي في الجمع العام.",
        },
        order: 6,
      },
    ],

    cities: [
      { id: "c-1", name: { fr: "Grand Casablanca", ar: "الدار البيضاء الكبرى" }, order: 1 },
      { id: "c-2", name: { fr: "Rabat — Salé", ar: "الرباط — سلا" }, order: 2 },
      { id: "c-3", name: { fr: "Fès", ar: "فاس" }, order: 3 },
      { id: "c-4", name: { fr: "Marrakech — Haouz", ar: "مراكش — الحوز" }, order: 4 },
      { id: "c-5", name: { fr: "Souss", ar: "سوس" }, order: 5 },
      { id: "c-6", name: { fr: "Tanger", ar: "طنجة" }, order: 6 },
    ],

    donationTiers: [
      {
        id: "dt-1",
        amountMad: 100,
        label: { fr: "100 MAD", ar: "100 درهم" },
        impact: {
          fr: "un kit d’hygiène complet ou des fournitures de base pour un élève",
          ar: "حقيبة نظافة كاملة أو لوازم مدرسية أساسية لتلميذ",
        },
        order: 1,
      },
      {
        id: "dt-2",
        amountMad: 250,
        label: { fr: "250 MAD", ar: "250 درهم" },
        impact: {
          fr: "les cahiers d’un enfant pour un mois, ou un mois de cercle de Coran (livre, cahier et goûter)",
          ar: "دفاتر طفل لشهر كامل، أو شهر من حلقة القرآن (مصحف ودفتر ووجبة خفيفة)",
        },
        order: 2,
      },
      {
        id: "dt-3",
        amountMad: 500,
        label: { fr: "500 MAD", ar: "500 درهم" },
        impact: {
          fr: "un panier alimentaire familial préparé avec les épiceries du quartier",
          ar: "قفة غذائية عائلية متكاملة تُعدّ مع بقالات الحي",
        },
        order: 3,
      },
      {
        id: "dt-4",
        amountMad: 1000,
        label: { fr: "1 000 MAD", ar: "1000 درهم" },
        impact: {
          fr: "une aide importante au loyer ou la prise en charge d’une ordonnance médicale",
          ar: "مساهمة مهمة في الكراء أو تغطية وصفة طبية كاملة",
        },
        order: 4,
      },
      {
        id: "dt-5",
        amountMad: 2500,
        label: { fr: "2 500 MAD", ar: "2500 درهم" },
        impact: {
          fr: "trois kits d’urgence 72 h complets (eau, couvertures, lampes, hygiène)",
          ar: "ثلاث حقائب طوارئ كاملة لـ 72 ساعة (ماء، أغطية، مصابيح، نظافة)",
        },
        order: 5,
      },
    ],

    submissions: [
      {
        id: "sub-demo-1",
        reference: "DAK-2026-0001",
        type: "don",
        status: "nouveau",
        name: "Nadia Benjelloun",
        email: "nadia.b@example.ma",
        phone: "+212 6 61 12 34 56",
        city: "Casablanca",
        amountMad: 500,
        frequency: "mensuel",
        cause: "orphelins",
        message: "Je souhaite soutenir les fournitures et la santé d’un enfant via virement bancaire.",
        adminNote: "",
        createdAt: "2026-12-21T14:20:00.000Z",
        updatedAt: "2026-12-21T14:20:00.000Z",
      },
      {
        id: "sub-demo-2",
        reference: "DAK-2026-0002",
        type: "benevolat",
        status: "en_cours",
        name: "Rachid El Idrissi",
        email: "rachid.i@example.ma",
        phone: "+212 6 52 90 11 42",
        city: "Casablanca",
        availability: "Samedi matin",
        pole: "Cercles de Coran",
        message: "J’ai mémorisé une grande partie du Coran et j’aimerais accompagner le groupe des petits le samedi.",
        adminNote: "Rappelé le 22/12 — invité au local mardi à 10h.",
        createdAt: "2026-12-20T10:05:00.000Z",
        updatedAt: "2026-12-22T09:15:00.000Z",
      },
      {
        id: "sub-demo-3",
        reference: "DAK-2026-0003",
        type: "parrainage",
        status: "traite",
        name: "Leila Mansouri",
        email: "leila.m@example.ma",
        phone: "+212 6 70 44 88 12",
        city: "Rabat",
        childId: "ch-5",
        childName: "Nour",
        amountMad: 350,
        frequency: "mensuel",
        message: "Intention de parrainage mensuel pour l’année scolaire 2026-2027.",
        adminNote: "Mise en relation effectuée par Amina.",
        createdAt: "2026-12-16T16:40:00.000Z",
        updatedAt: "2026-12-18T11:30:00.000Z",
      },
    ],

    media: [
      { id: "med-hero", name: "hero.jpg", url: "/photos/hero.jpg", alt: { fr: "Bénévoles remettant un panier dans la cour", ar: "متطوعون يسلمون قفة في الفناء" }, source: "builtin", createdAt: NOW },
      { id: "med-visite", name: "visite.jpg", url: "/photos/visite.jpg", alt: { fr: "Visite à domicile", ar: "زيارة منزلية" }, source: "builtin", createdAt: NOW },
      { id: "med-paniers", name: "paniers.jpg", url: "/photos/paniers.jpg", alt: { fr: "Panier alimentaire", ar: "قفة غذائية" }, source: "builtin", createdAt: NOW },
      { id: "med-classe", name: "classe.jpg", url: "/photos/classe.jpg", alt: { fr: "Atelier scolaire", ar: "ورشة دراسية" }, source: "builtin", createdAt: NOW },
      { id: "med-urgence", name: "urgence.jpg", url: "/photos/urgence.jpg", alt: { fr: "Cellule d'urgence", ar: "خلية الطوارئ" }, source: "builtin", createdAt: NOW },
      { id: "med-foyer", name: "foyer.jpg", url: "/photos/foyer.jpg", alt: { fr: "Accompagnement logement", ar: "دعم السكن" }, source: "builtin", createdAt: NOW },
      { id: "med-coran", name: "coran.jpg", url: "/photos/coran.jpg", alt: { fr: "Cercles de mémorisation du Coran", ar: "حلقات تحفيظ القرآن" }, source: "builtin", createdAt: NOW },
      { id: "med-equipe", name: "equipe.jpg", url: "/photos/equipe.jpg", alt: { fr: "Équipe de bénévoles devant le local", ar: "فريق المتطوعين أمام المقر" }, source: "builtin", createdAt: NOW },
      { id: "med-salma", name: "temoin-salma.jpg", url: "/photos/temoin-salma.jpg", alt: { fr: "Portrait de Salma", ar: "صورة سلمى" }, source: "builtin", createdAt: NOW },
      { id: "med-karim", name: "temoin-karim.jpg", url: "/photos/temoin-karim.jpg", alt: { fr: "Portrait de Karim", ar: "صورة كريم" }, source: "builtin", createdAt: NOW },
      { id: "med-hassan", name: "temoin-hassan.jpg", url: "/photos/temoin-hassan.jpg", alt: { fr: "Portrait de Hassan", ar: "صورة حسن" }, source: "builtin", createdAt: NOW },
      { id: "med-fatima", name: "temoin-fatima.jpg", url: "/photos/temoin-fatima.jpg", alt: { fr: "Portrait de Fatima", ar: "صورة فاطمة" }, source: "builtin", createdAt: NOW },
    ],

    users: [
      {
        id: "usr-admin-1",
        name: adminName,
        email: adminEmail,
        role: "admin",
        active: true,
        passwordHash: hashPassword(adminPassword),
        createdAt: NOW,
      },
      {
        id: "usr-editor-1",
        name: "Amina (Éditrice)",
        email: "editeur@daralkarama.org",
        role: "editeur",
        active: true,
        passwordHash: hashPassword("KaramaEdit2026!"),
        createdAt: NOW,
      },
    ],

    audit: [
      {
        id: "aud-1",
        userId: "usr-admin-1",
        userName: adminName,
        userRole: "admin",
        action: "sync",
        section: "Initialisation",
        summary: "Contenus initiaux importés depuis Dar Al Karama (FR / AR).",
        createdAt: NOW,
      },
    ],

    sheets: {
      spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID || "1H7kA7MpMIcqfiAFZiiuaGCYxMSTv3afbqwl6joOPKss",
      tabName: process.env.GOOGLE_SHEETS_TAB_NAME || "Textes du site",
      driveFolderId: process.env.GOOGLE_DRIVE_FOLDER_ID || "1kG6r3LNkSu0Zq0YQAhl0C9st0Wl1yZxZ",
      csvUrl: process.env.GOOGLE_SHEETS_CSV_URL || "",
      autoPullEnabled: false,
      lastSyncAt: "2026-12-10T09:38:00.000Z",
      lastSyncDirection: "pull",
      lastSyncCount: 85,
      lastSyncStatus: "ok",
      lastSyncMessage: "Prêt à synchroniser avec la feuille « Textes du site ».",
    },
  };
}
