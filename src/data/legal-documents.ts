export type LegalDocumentBlock =
  | { type: 'paragraph'; text: string; muted?: boolean }
  | { type: 'list'; items: string[]; ordered?: boolean };

export type LegalDocumentSection = {
  id: string;
  title: string;
  blocks: LegalDocumentBlock[];
};

export type LegalDocument = {
  headerTitle: string;
  title: string;
  updatedAt: string;
  sections: LegalDocumentSection[];
};

export const legalDocuments = {
  legalNotices: {
    headerTitle: 'Mentions légales',
    title: 'Mentions légales',
    updatedAt: 'Édition d’octobre 2026 — Conformément aux obligations légales en vigueur',
    sections: [
      {
        id: 'editeur',
        title: 'Éditeur de la plateforme',
        blocks: [
          { type: 'paragraph', text: 'Nom du service : CinéMax — Plateforme de diffusion vidéo à la demande (SVOD / streaming légal).' },
          { type: 'paragraph', text: 'Siège social : Afrique de l’Ouest.' },
          { type: 'paragraph', text: 'Responsable de la publication : Équipe Technique & Éditoriale CinéMax.' },
          { type: 'paragraph', text: 'Directeur de la publication : Le représentant légal de la structure éditrice.' },
          { type: 'paragraph', text: 'Contact éditorial et réclamations : cinemax.app221@gmail.com' },
          { type: 'paragraph', text: 'CinéMax est un service indépendant. Il n’est affilié à aucun studio, réseau de télévision ou fournisseur de catalogue tiers, sauf mention contraire explicite sur les fiches d’œuvres concernées.', muted: true },
        ],
      },
      {
        id: 'hebergement',
        title: 'Hébergement de l’application et des vidéos',
        blocks: [
          { type: 'paragraph', text: 'Application Web et base de données : hébergées sur une infrastructure cloud sécurisée. Les données applicatives sont stockées sur une base de données PostgreSQL gérée, avec sauvegardes régulières et chiffrement au repos.' },
          { type: 'paragraph', text: 'Diffusion vidéo : les vidéos sont lues depuis des URL directes (fichiers MP4/WebM ou playlists HLS) renseignées par l’éditeur auprès de son hébergeur vidéo dédié. La diffusion s’effectue via un réseau de distribution de contenu (CDN) pour optimiser la qualité de lecture.' },
          { type: 'paragraph', text: 'Application mobile : l’application Android (APK) est distribuée directement par CinéMax via un lien de téléchargement sécurisé disponible sur le site.' },
          { type: 'paragraph', text: 'Les coordonnées complètes de chaque hébergeur, ainsi que ses conditions propres, sont disponibles sur demande écrite adressée à l’éditeur à cinemax.app221@gmail.com.', muted: true },
        ],
      },
      {
        id: 'propriete',
        title: 'Propriété intellectuelle',
        blocks: [
          { type: 'paragraph', text: 'L’ensemble des éléments composant le site — structure, code source, charte graphique, logos, interfaces utilisateur, textes éditoriaux et contenus originaux — est protégé par le droit de la propriété intellectuelle et appartient exclusivement à CinéMax ou à ses concédants.' },
          { type: 'paragraph', text: 'Œuvres tierces : les affiches, bandes-annonces, synopsis, photos de casting, titres et marques cités demeurent la propriété exclusive de leurs ayants droit respectifs (studios, producteurs, distributeurs). Ils sont utilisés dans le cadre de licences d’exploitation valides, d’accords de distribution ou de limites légales (citation, accès libre). Leur présence sur CinéMax ne vaut en aucun cas transfert de propriété ni approbation de la part des ayants droit.' },
          { type: 'paragraph', text: 'Interdictions : toute reproduction, représentation, modification, adaptation, traduction, distribution ou exploitation non autorisée de tout ou partie du site, y compris par le biais de scripts automatisés (web scraping, bots, crawlers), est strictement interdite et susceptible de constituer une contrefaçon sanctionnée par les articles L.335-2 et suivants du Code de la propriété intellectuelle ainsi que par les textes équivalents applicables.' },
          { type: 'paragraph', text: 'Marques : la marque « CinéMax » et tous les logos associés sont déposés ou en cours de dépôt. Toute utilisation non autorisée de ces signes distinctifs est interdite.' },
        ],
      },
      {
        id: 'donnees',
        title: 'Données personnelles et cookies',
        blocks: [
          { type: 'paragraph', text: 'Le traitement des données à caractère personnel, les finalités, les bases légales, les durées de conservation et l’usage des cookies sont décrits en détail dans notre Politique de Confidentialité.' },
          { type: 'paragraph', text: 'Pour exercer vos droits (accès, rectification, effacement, limitation, opposition, portabilité), écrivez à cinemax.app221@gmail.com. Nous nous engageons à vous répondre dans un délai de 30 jours maximum.' },
        ],
      },
      {
        id: 'signalement',
        title: 'Signalement d’un contenu et droit d’auteur',
        blocks: [
          { type: 'paragraph', text: 'Toute personne titulaire de droits d’auteur ou représentant légal estimant qu’un contenu diffusé sur CinéMax porte atteinte à ses prérogatives peut saisir l’éditeur via la procédure de notification et de retrait décrite à l’article 4 de nos Conditions Générales d’Utilisation.' },
          { type: 'paragraph', text: 'Contact dédié aux droits : cinemax.app221@gmail.com' },
          { type: 'paragraph', text: 'CinéMax s’engage à traiter tout signalement légitime dans un délai de 48 heures ouvrées et à prendre les mesures conservatoires appropriées, y compris la désactivation immédiate du contenu contesté.', muted: true },
        ],
      },
      {
        id: 'responsabilite',
        title: 'Limitation de responsabilité',
        blocks: [
          { type: 'paragraph', text: 'CinéMax met en œuvre tous les moyens raisonnables pour assurer la qualité, l’exactitude et la disponibilité du service. Toutefois, la plateforme ne saurait être tenue responsable :' },
          {
            type: 'list',
            items: [
              'Des interruptions temporaires de service liées à la maintenance planifiée ou à un cas de force majeure.',
              'Des dommages directs ou indirects résultant de l’utilisation ou de l’impossibilité d’utiliser le service.',
              'Des contenus ou informations fournis par des tiers et accessibles via des liens hypertextes externes.',
              'De la qualité de connexion internet de l’utilisateur, qui peut affecter l’expérience de lecture.',
            ],
          },
        ],
      },
      {
        id: 'droit',
        title: 'Droit applicable et médiation',
        blocks: [
          { type: 'paragraph', text: 'Les présentes mentions légales sont soumises au droit applicable dans le pays d’établissement de l’éditeur. En cas de litige, les parties s’engagent à rechercher en premier lieu une solution amiable.' },
          { type: 'paragraph', text: 'À défaut de résolution amiable dans un délai de 60 jours, le litige sera soumis à la compétence exclusive des tribunaux du ressort de l’éditeur.' },
          { type: 'paragraph', text: 'Médiation : avant toute action en justice, l’utilisateur peut recourir gratuitement à un médiateur de la consommation. Le formulaire européen de résolution en ligne des litiges (RLL) est accessible sur le site de la Commission européenne.' },
        ],
      },
      {
        id: 'modification',
        title: 'Modification des mentions légales',
        blocks: [
          { type: 'paragraph', text: 'CinéMax se réserve le droit de modifier les présentes mentions légales à tout moment pour refléter les évolutions du service, de la réglementation ou de l’organisation de l’éditeur. La version applicable est celle publiée sur cette page à la date de votre consultation. Nous vous invitons à consulter régulièrement cette page pour prendre connaissance des éventuelles mises à jour.' },
          { type: 'paragraph', text: 'Pour toute question relative à ces mentions légales, contactez-nous à cinemax.app221@gmail.com.', muted: true },
        ],
      },
      {
        id: 'mineurs',
        title: 'Protection des mineurs',
        blocks: [
          { type: 'paragraph', text: 'CinéMax s’engage à protéger les mineurs et à leur offrir un environnement de navigation sûr et adapté. Certaines œuvres disponibles sur la plateforme sont classées avec des avertissements de contenu et ne sont pas destinées aux enfants.' },
          { type: 'paragraph', text: 'Classification par âge : les œuvres sont classées selon des recommandations d’âge (Tous publics, 10+, 12+, 16+, Interdit aux moins de 18 ans). Ces classifications sont indicatives et visent à guider les parents dans leur rôle éducatif.' },
          { type: 'paragraph', text: 'Contrôle parental : nous encourageons les parents à utiliser les fonctionnalités de contrôle parental disponibles sur leurs appareils et navigateurs pour superviser l’accès des mineurs à notre plateforme.' },
          { type: 'paragraph', text: 'Inscription des mineurs : la création d’un compte par un mineur de moins de 13 ans nécessite le consentement explicite d’un parent ou d’un tuteur légal. En cas de doute sur l’âge de l’utilisateur, nous nous réservons le droit de demander une preuve d’identité ou de consentement parental.' },
          { type: 'paragraph', text: 'Si vous estimez qu’un contenu inapproprié est accessible aux mineurs, signalez-le à cinemax.app221@gmail.com.', muted: true },
        ],
      },
      {
        id: 'accessibilite',
        title: 'Accessibilité',
        blocks: [
          { type: 'paragraph', text: 'CinéMax s’engage à rendre son service accessible à toutes les personnes, y compris celles en situation de handicap, conformément aux bonnes pratiques d’accessibilité numérique.' },
          { type: 'paragraph', text: 'Mesures en place :' },
          {
            type: 'list',
            items: [
              'Navigation au clavier pour les utilisateurs ne pouvant pas utiliser de souris.',
              'Contraste des couleurs conforme aux standards WCAG 2.1 niveau AA.',
              'Sous-titres disponibles pour certaines œuvres du catalogue.',
              'Descriptions audio pour les utilisateurs malvoyants (en cours de déploiement).',
              'Structure sémantique du code HTML pour les lecteurs d’écran.',
            ],
          },
          { type: 'paragraph', text: 'Amélioration continue : nous travaillons continuellement à améliorer l’accessibilité de notre plateforme. Si vous rencontrez un obstacle ou avez des suggestions, contactez-nous à cinemax.app221@gmail.com.' },
          { type: 'paragraph', text: 'Conformément à la réglementation en vigueur, nous nous engageons à atteindre un niveau d’accessibilité conforme aux références du Référentiel Général d’Amélioration de l’Accessibilité (RGAA).', muted: true },
        ],
      },
    ],
  },
  privacy: {
    headerTitle: 'Confidentialité',
    title: 'Politique de confidentialité',
    updatedAt: 'Dernière mise à jour : 12 octobre 2026 — Version 2.0',
    sections: [
      {
        id: 'responsable',
        title: 'Responsable du traitement',
        blocks: [
          { type: 'paragraph', text: 'Responsable : CinéMax — Plateforme de diffusion vidéo à la demande.' },
          { type: 'paragraph', text: 'Contact DPO : cinemax.app221@gmail.com' },
          { type: 'paragraph', text: 'Contact général : cinemax.app221@gmail.com' },
          { type: 'paragraph', text: 'La présente politique décrit quelles données personnelles nous collectons, pourquoi nous les traitons, comment nous les protégeons, avec qui nous les partageons, et quels sont vos droits. Elle s’applique à l’ensemble des services CinéMax, incluant le site web et l’application mobile.' },
        ],
      },
      {
        id: 'donnees-collectees',
        title: 'Données collectées',
        blocks: [
          { type: 'paragraph', text: 'Nous appliquons le principe de minimisation et ne collectons que les données strictement nécessaires au fonctionnement du service :' },
          { type: 'paragraph', text: 'Données de compte : adresse e-mail et mot de passe (haché via Bcrypt) pour l’authentification, ainsi qu’un nom d’affichage facultatif.' },
          { type: 'paragraph', text: 'Données d’usage : historique de visionnage, progression de lecture (position sauvegardée toutes les 10 secondes), et durée de session, pour vous permettre de reprendre une vidéo là où vous l’avez laissée et personnaliser votre expérience.' },
          { type: 'paragraph', text: 'Préférences : favoris, liste de souhaits, langue d’interface, et paramètres de notification.' },
          { type: 'paragraph', text: 'Statistiques d’audience : les chemins des pages consultées sont enregistrés uniquement après votre accord. Si vous êtes connecté, ces visites peuvent être associées à votre compte.' },
          { type: 'paragraph', text: 'Données de paiement : nous ne collectons aucune donnée bancaire. Les paiements sont traités intégralement par notre prestataire PayDunya ; nous ne conservons que l’identifiant de transaction, le statut et le montant, jamais vos coordonnées de carte ou de compte mobile money.' },
        ],
      },
      {
        id: 'finalites',
        title: 'Finalités et base légale du traitement',
        blocks: [
          { type: 'paragraph', text: 'Vos données sont traitées pour des finalités déterminées, explicites et légitimes :' },
          { type: 'paragraph', text: 'Création et sécurisation du compte — Base légale : exécution du contrat. Votre adresse e-mail et mot de passe haché sont nécessaires pour créer et protéger votre compte.' },
          { type: 'paragraph', text: 'Fourniture du service de streaming — Base légale : exécution du contrat. L’historique de lecture et la progression sont essentiels pour la reprise automatique et le fonctionnement du lecteur.' },
          { type: 'paragraph', text: 'Gestion de l’abonnement Premium — Base légale : exécution du contrat. Les données de transaction sont nécessaires pour activer et renouveler votre abonnement.' },
          { type: 'paragraph', text: 'Newsletter et communications — Base légale : consentement explicite. Nous envoyons des e-mails informatifs uniquement si vous y avez consenti. Vous pouvez vous désinscrire à tout moment.' },
          { type: 'paragraph', text: 'Statistiques et amélioration du service — Base légale : consentement. Les statistiques d’audience ne sont enregistrées qu’après votre accord, que vous pouvez retirer à tout moment.' },
          { type: 'paragraph', text: 'Obligations légales — Base légale : obligation légale. Conservation des données de facturation et gestion des signalements de contenu conformément à la réglementation.' },
        ],
      },
      {
        id: 'partage',
        title: 'Absence de revente et partage des données',
        blocks: [
          { type: 'paragraph', text: 'Vos données personnelles ne sont ni vendues, ni louées, ni cédées à des tiers à des fins commerciales, publicitaires ou de profilage comportemental.' },
          { type: 'paragraph', text: 'Elles ne sont partagées qu’avec nos sous-traitants techniques strictement nécessaires au fonctionnement du service, dans le cadre de contrats de traitement de données imposant des obligations de confidentialité et de sécurité :' },
          {
            type: 'list',
            items: [
              'Hébergement cloud : infrastructure serveur et base de données PostgreSQL.',
              'Diffusion vidéo : hébergeur vidéo et réseau de distribution de contenu (CDN).',
              'Paiement : prestataire PayDunya (Wave, Orange Money, cartes bancaires).',
              'Communication : service d’envoi d’e-mails transactionnels et de newsletter.',
            ],
          },
          { type: 'paragraph', text: 'Aucun sous-traitant ne peut utiliser vos données à des fins autres que celles explicitement définies par CinéMax.', muted: true },
        ],
      },
      {
        id: 'transferts',
        title: 'Transferts internationaux de données',
        blocks: [
          { type: 'paragraph', text: 'Certaines de nos infrastructures (hébergement, CDN) peuvent être hébergées dans des pays hors de votre juridiction. Dans ce cas, nous nous assurons que :' },
          {
            type: 'list',
            items: [
              'Le pays de destination offre un niveau de protection adéquat des données personnelles.',
              'Des clauses contractuelles types (SCC) sont mises en place avec les sous-traitants concernés.',
              'Les mesures techniques de chiffrement sont appliquées aux données en transit et au repos.',
            ],
          },
        ],
      },
      {
        id: 'securite',
        title: 'Sécurité des données',
        blocks: [
          { type: 'paragraph', text: 'Nous mettons en œuvre des mesures techniques et organisationnelles appropriées pour protéger vos données personnelles contre tout accès non autorisé, modification, divulgation ou destruction :' },
          {
            type: 'list',
            items: [
              'Chiffrement : tous les échanges sont chiffrés via HTTPS/TLS. Les mots de passe sont hachés avec l’algorithme Bcrypt avant stockage.',
              'Contrôle d’accès : l’accès aux données est limité au strict nécessaire selon le principe du moindre privilège.',
              'Sauvegardes : des sauvegardes régulières et chiffrées sont effectuées pour garantir la disponibilité et l’intégrité des données.',
              'Authentification : les sessions utilisateur sont protégées par des jetons sécurisés (HTTP-only cookies).',
              'Audits : les mesures de sécurité sont régulièrement révisées et améliorées.',
            ],
          },
          { type: 'paragraph', text: 'Aucun membre de l’équipe CinéMax ne peut accéder à votre mot de passe en clair. En cas de suspicion de fuite de données, nous nous engageons à vous informer et à notifier les autorités compétentes dans les délais légaux.', muted: true },
        ],
      },
      {
        id: 'conservation',
        title: 'Durée de conservation des données',
        blocks: [
          { type: 'paragraph', text: 'Nous conservons vos données personnelles uniquement aussi longtemps que nécessaire :' },
          { type: 'paragraph', text: 'Données de compte : conservées pendant toute la durée de vie de votre compte, puis supprimées ou anonymisées dans un délai de 30 jours après sa fermeture définitive.' },
          { type: 'paragraph', text: 'Historique de lecture et préférences : conservées tant que votre compte est actif. Supprimées lors de la suppression du compte.' },
          { type: 'paragraph', text: 'Données de facturation : conservées conformément aux obligations comptables et fiscales applicables (généralement 10 ans).' },
          { type: 'paragraph', text: 'Statistiques de navigation : les chemins des pages sont conservés pendant 13 mois maximum. Avec un compte connecté, ils peuvent être associés à votre compte ; sans connexion, aucun identifiant de compte n’est enregistré pour ces visites.' },
          { type: 'paragraph', text: 'Logs de connexion : conservés pendant 6 mois maximum pour la détection et la prévention des accès frauduleux.' },
        ],
      },
      {
        id: 'cookies',
        title: 'Cookies et traceurs',
        blocks: [
          { type: 'paragraph', text: 'Nous utilisons des cookies et technologies similaires à des fins strictement limitées :' },
          { type: 'paragraph', text: 'Statistiques d’audience : si vous les acceptez, les pages consultées sont comptabilisées et peuvent être associées à votre compte lorsque vous êtes connecté. Le script Umami est chargé uniquement s’il est configuré et après votre accord.' },
          { type: 'paragraph', text: 'Publicités tierces : sur le site, les scripts publicitaires sont chargés uniquement après votre accord. Dans l’application mobile, les choix relatifs aux publicités Google AdMob sont gérés séparément par le formulaire de consentement Google (UMP).' },
          { type: 'paragraph', text: 'Votre choix : le site mémorise vos préférences facultatives dans le cookie de première partie cinemax_consent pendant 180 jours. Dans l’application mobile, votre préférence d’audience est conservée localement. Les statistiques facultatives restent désactivées tant que vous ne les avez pas acceptées.' },
          { type: 'paragraph', text: 'Vous pouvez modifier ou retirer votre choix à tout moment depuis les préférences de confidentialité du site ou de l’application. Le refus n’empêche pas l’utilisation des fonctions essentielles.' },
        ],
      },
      {
        id: 'droits',
        title: 'Vos droits (RGPD et réglementations applicables)',
        blocks: [
          { type: 'paragraph', text: 'Conformément au Règlement Général sur la Protection des Données (RGPD) et aux réglementations locales applicables, vous disposez des droits suivants :' },
          { type: 'paragraph', text: 'Droit d’accès : vous pouvez demander une copie de toutes les données personnelles que nous détenons à votre sujet.' },
          { type: 'paragraph', text: 'Droit de rectification : vous pouvez demander la correction de données inexactes ou incomplètes.' },
          { type: 'paragraph', text: 'Droit à l’effacement : vous pouvez demander la suppression de vos données (« droit à l’oubli »), sous réserve de nos obligations légales de conservation.' },
          { type: 'paragraph', text: 'Droit à la limitation : vous pouvez demander la suspension temporaire du traitement de vos données dans certains cas.' },
          { type: 'paragraph', text: 'Droit à la portabilité : vous pouvez recevoir vos données dans un format structuré, couramment utilisé et lisible par machine.' },
          { type: 'paragraph', text: 'Droit d’opposition : vous pouvez vous opposer au traitement de vos données à des fins d’intérêt légitime ou de marketing.' },
          { type: 'paragraph', text: 'Droit de retirer le consentement : si le traitement repose sur votre consentement, vous pouvez le retirer à tout moment sans affecter la licéité du traitement antérieur.' },
          { type: 'paragraph', text: 'Comment exercer vos droits :' },
          {
            type: 'list',
            items: [
              'Depuis la page Mon Compte pour certaines actions (modification du profil, suppression du compte).',
              'Par e-mail à cinemax.app221@gmail.com pour les demandes plus complexes.',
            ],
          },
          { type: 'paragraph', text: 'Nous nous engageons à traiter votre demande dans un délai de 30 jours maximum, et à vous fournir une réponse claire et motivée.' },
          { type: 'paragraph', text: 'Si vous estimez que vos droits ne sont pas respectés, vous pouvez introduire une réclamation auprès de l’autorité de protection des données compétente de votre pays de résidence.', muted: true },
        ],
      },
      {
        id: 'modification',
        title: 'Modification de la politique de confidentialité',
        blocks: [
          { type: 'paragraph', text: 'CinéMax se réserve le droit de modifier la présente politique de confidentialité à tout moment pour refléter les évolutions du service, de la réglementation, ou de nos pratiques de traitement des données.' },
          { type: 'paragraph', text: 'La version applicable est celle publiée sur cette page à la date de votre consultation. En cas de modification substantielle, nous informerons les utilisateurs par e-mail ou par notification sur la Plateforme.' },
          { type: 'paragraph', text: 'Pour toute question relative à cette politique, contactez-nous à cinemax.app221@gmail.com.', muted: true },
        ],
      },
      {
        id: 'mineurs',
        title: 'Protection des données des mineurs',
        blocks: [
          { type: 'paragraph', text: 'CinéMax s’engage à protéger particulièrement les données personnelles des mineurs. Nous savons que les enfants et adolescents peuvent être plus vulnérables en matière de protection de leurs données.' },
          { type: 'paragraph', text: 'Collecte des données des mineurs : nous ne collectons pas sciemment les données personnelles de mineurs de moins de 13 ans sans le consentement d’un parent ou d’un tuteur légal. Si un parent ou tuteur estime que son enfant nous a fourni des données sans consentement, il peut nous contacter à cinemax.app221@gmail.com pour demander la suppression de ces données.' },
          { type: 'paragraph', text: 'Mesures spécifiques : pour les comptes de mineurs, nous appliquons des paramètres de confidentialité renforcés par défaut, limitant le partage de données et les communications marketing.' },
        ],
      },
      {
        id: 'accessibilite',
        title: 'Accessibilité de la politique',
        blocks: [
          { type: 'paragraph', text: 'Cette politique de confidentialité est rédigée dans un langage clair et accessible. Si vous avez des difficultés à comprendre certains termes ou sections, n’hésitez pas à nous contacter.' },
          { type: 'paragraph', text: 'Version simplifiée : une version simplifiée de cette politique est disponible sur demande à cinemax.app221@gmail.com.' },
          { type: 'paragraph', text: 'Si vous rencontrez un obstacle d’accessibilité, contactez-nous à cinemax.app221@gmail.com.', muted: true },
        ],
      },
    ],
  },
  terms: {
    headerTitle: 'Conditions',
    title: 'Conditions générales d’utilisation',
    updatedAt: 'Dernière mise à jour : 12 octobre 2026 — Version 2.0',
    sections: [
      {
        id: 'definitions',
        title: 'Définitions',
        blocks: [
          { type: 'paragraph', text: '« Plateforme » : le site web CinéMax, l’application mobile associée, et l’ensemble des services y compris l’administration.' },
          { type: 'paragraph', text: '« Utilisateur » : toute personne physique accédant à la Plateforme, qu’elle soit inscrite ou non.' },
          { type: 'paragraph', text: '« Compte » : l’espace personnel créé par l’utilisateur lors de l’inscription, lui permettant d’accéder aux fonctionnalités réservées.' },
          { type: 'paragraph', text: '« Contenu » : l’ensemble des films, séries, animés, affiches, bandes-annonces, synopsis et métadonnées disponibles sur la Plateforme.' },
          { type: 'paragraph', text: '« Pass Premium » : l’abonnement payant donnant accès aux contenus exclusifs et aux fonctionnalités étendues.' },
          { type: 'paragraph', text: '« Freemium » : le modèle d’accès gratuit partiel au catalogue, avec publicités ou limitations.' },
        ],
      },
      {
        id: 'objet',
        title: 'Objet du service',
        blocks: [
          { type: 'paragraph', text: 'CinéMax propose une plateforme de diffusion vidéo à la demande en ligne légale, comprenant des œuvres en accès libre (formule Freemium) et des contenus exclusifs accessibles via un abonnement payant (Pass Premium). Les présentes Conditions Générales d’Utilisation (CGU) régissent l’accès et l’usage du site, de ses applications et de l’ensemble de ses services.' },
          { type: 'paragraph', text: 'L’utilisation du service implique l’acceptation pleine et entière des présentes CGU. Si vous n’acceptez pas ces conditions, vous ne devez pas utiliser la plateforme.' },
          { type: 'paragraph', text: 'Portée du service : CinéMax diffuse des films, séries télévisées, documentaires et animés dans divers genres (action, romance, comédie, horreur, fantastique, science-fiction, etc.). Le catalogue est régulièrement mis à jour et peut varier selon les accords de distribution en vigueur.' },
        ],
      },
      {
        id: 'acces',
        title: 'Accès au service et inscription',
        blocks: [
          { type: 'paragraph', text: 'L’accès au catalogue gratuit est ouvert à tout visiteur sans inscription. La création d’un compte est nécessaire pour bénéficier des fonctionnalités suivantes :' },
          {
            type: 'list',
            items: [
              'Reprise automatique de lecture (sauvegarde de la position toutes les 10 secondes).',
              'Gestion des favoris et de la liste de souhaits.',
              'Accès à l’historique de visionnage personnalisé.',
              'Accès aux contenus exclusifs réservés aux abonnés Premium.',
              'Partage de liens vers des œuvres du catalogue.',
              'Recevoir des notifications sur les nouveautés et mises à jour.',
            ],
          },
          { type: 'paragraph', text: 'Vous devez fournir des informations exactes et complètes lors de l’inscription, avoir l’âge minimum requis par la loi de votre pays, et être responsable de la confidentialité de vos identifiants. CinéMax décline toute responsabilité en cas de perte ou de vol de mot de passe.' },
          { type: 'paragraph', text: 'Suspension du compte : CinéMax se réserve le droit de suspendre ou de supprimer tout compte en cas de violation des présentes CGU, de comportement abusif, ou d’usage frauduleux du service, sans préavis ni indemnisation.' },
        ],
      },
      {
        id: 'propriete',
        title: 'Respect des droits de propriété intellectuelle',
        blocks: [
          { type: 'paragraph', text: 'Toutes les vidéos diffusées sur CinéMax font l’objet de licences d’exploitation valides ou relèvent de licences libres / du domaine public vérifiées par l’équipe éditoriale.' },
          { type: 'paragraph', text: 'Interdictions : toute reproduction, redistribution, extraction, téléchargement, diffusion publique, retransmission, archivage ou exploitation commerciale non autorisée des contenus est strictement prohibée. Cela inclut, de manière non exhaustive :' },
          {
            type: 'list',
            items: [
              'Le téléchargement ou l’enregistrement de flux vidéo.',
              'Le partage de comptes entre plusieurs utilisateurs non autorisés.',
              'L’utilisation de scripts, bots ou outils automatisés pour extraire des données.',
              'La revente ou la sous-location d’accès au service.',
              'Le contournement des mesures techniques de protection (DRM, restrictions géographiques).',
            ],
          },
          { type: 'paragraph', text: 'Tout manquement est susceptible d’engager votre responsabilité civile et pénale conformément à la législation en vigueur.' },
        ],
      },
      {
        id: 'retrait',
        title: 'Procédure de retrait des contenus et réponse aux incidents',
        blocks: [
          { type: 'paragraph', text: 'Si vous êtes titulaire de droits d’auteur ou représentant légal et estimez qu’un contenu diffusé sur CinéMax porte atteinte à vos prérogatives, veuillez suivre la procédure suivante :' },
          {
            type: 'list',
            ordered: true,
            items: [
              'Signalement : adressez un avis complet à cinemax.app221@gmail.com en précisant le titre de l’œuvre, l’URL exacte du contenu, la nature de votre droit, et toute preuve de titularité.',
              'Accusé de réception : vous recevrez un accusé de réception sous 24 heures ouvrées confirmant la prise en compte de votre signalement.',
              'Mesure conservatoire : désactivation immédiate du contenu contesté sous 48 heures maximum, à titre conservatoire, durant l’instruction du litige.',
              'Instruction : l’équipe juridique examinera votre demande et vous informera de la décision dans un délai de 15 jours ouvrés.',
              'Retrait définitif : suppression du contenu et purge des flux CDN en cas de confirmation de contestation légitime.',
            ],
          },
          { type: 'paragraph', text: 'En cas de signalement abusif ou de fausse déclaration, CinéMax se réserve le droit de poursuivre l’auteur du signalement pour dommages et préjudices subis.', muted: true },
        ],
      },
      {
        id: 'abonnement',
        title: 'Abonnement, résiliation et remboursement',
        blocks: [
          { type: 'paragraph', text: 'L’abonnement au Pass Premium est sans engagement de durée minimale. Vous pouvez interrompre le renouvellement automatique à tout moment, sans frais supplémentaires, depuis la page Mon Compte ou en contactant le support.' },
          { type: 'paragraph', text: 'Formules disponibles :' },
          {
            type: 'list',
            items: [
              'Mensuel : 1 500 FCFA / mois, renouvellement automatique.',
              'Annuel : 15 000 FCFA / an (économie d’environ 17 %), renouvellement automatique.',
            ],
          },
          { type: 'paragraph', text: 'Moyens de paiement : les paiements sont traités par le prestataire PayDunya, acceptant Wave, Orange Money et les cartes bancaires. CinéMax ne stocke aucune donnée bancaire.' },
          { type: 'paragraph', text: 'Résiliation : l’abonnement donne accès aux contenus exclusifs jusqu’à la fin de la période payée. Sauf obligation légale contraire ou droit de rétractation applicable, les sommes versées pour une période entamée ne sont pas remboursables au prorata.' },
          { type: 'paragraph', text: 'Période d’essai : si une période d’essai gratuit est proposée, elle est limitée dans le temps et ne se renouvelle pas automatiquement en abonnement payant sans votre consentement explicite.' },
        ],
      },
      {
        id: 'contenu-utilisateur',
        title: 'Contenu généré par l’utilisateur',
        blocks: [
          { type: 'paragraph', text: 'Certaines fonctionnalités de la Plateforme peuvent permettre aux utilisateurs de générer du contenu (commentaires, listes personnalisées, partages). En publiant du contenu, vous déclarez et garantissez que :' },
          {
            type: 'list',
            items: [
              'Le contenu ne porte pas atteinte aux droits de tiers (droit d’auteur, droit à l’image, vie privée).',
              'Le contenu n’est pas illicite, diffamatoire, haineux, ou contraire aux bonnes mœurs.',
              'Vous détenez les droits nécessaires pour publier le contenu sur la Plateforme.',
            ],
          },
          { type: 'paragraph', text: 'CinéMax se réserve le droit de modérer, de retirer ou de refuser tout contenu utilisateur sans préavis, et de sanctionner les comptes en cas de violation répétée.' },
        ],
      },
      {
        id: 'comportement',
        title: 'Comportement des utilisateurs',
        blocks: [
          { type: 'paragraph', text: 'Vous vous engagez à utiliser la Plateforme de manière responsable et à respecter les présentes CGU. Il vous est strictement interdit de :' },
          {
            type: 'list',
            items: [
              'Contourner les mesures de protection technique des contenus (DRM, restrictions d’accès).',
              'Tenter d’accéder sans autorisation aux espaces réservés (administration, API internes).',
              'Perturber le fonctionnement normal du service (attaques DDoS, extraction automatisée, surcharge des serveurs).',
              'Usurper l’identité d’un tiers ou se faire passer pour un représentant de CinéMax.',
              'Installer ou diffuser des logiciels malveillants via la Plateforme.',
              'Partager votre compte avec des tiers non autorisés au-delà des limites définies par votre abonnement.',
            ],
          },
          { type: 'paragraph', text: 'Tout manquement peut entraîner la suspension immédiate ou la suppression définitive de votre compte, sans préavis ni indemnisation, ainsi que des poursuites judiciaires si nécessaire.' },
        ],
      },
      {
        id: 'responsabilite',
        title: 'Responsabilité et disponibilité du service',
        blocks: [
          { type: 'paragraph', text: 'CinéMax met en œuvre tous les moyens raisonnables pour assurer la disponibilité, la qualité et la sécurité du service, sans toutefois garantir une disponibilité ininterrompue ou exempte de tout défaut.' },
          { type: 'paragraph', text: 'Limitation de responsabilité : CinéMax ne saurait être tenue responsable :' },
          {
            type: 'list',
            items: [
              'Des interruptions temporaires de service liées à la maintenance planifiée ou non planifiée.',
              'Des dommages directs ou indirects résultant de l’utilisation ou de l’impossibilité d’utiliser le service, y compris la perte de données, de profits, ou d’opportunités.',
              'Des contenus ou informations fournis par des tiers et accessibles via des liens hypertextes externes.',
              'De la qualité de connexion internet de l’utilisateur, qui peut affecter l’expérience de lecture (débit insuffisant, latence, buffering).',
              'Des incompatibilités techniques avec certains navigateurs, appareils ou systèmes d’exploitation.',
            ],
          },
          { type: 'paragraph', text: 'Force majeure : CinéMax ne sera pas tenue responsable de tout retard ou défaut d’exécution de ses obligations en cas de force majeure, incluant mais sans s’y limiter : pannes de réseau, catastrophes naturelles, actes de terrorisme, guerres, épidémies, mesures gouvernementales, ou toute autre situation indépendante de sa volonté et imprévisible.' },
        ],
      },
      {
        id: 'modification',
        title: 'Modification des CGU et droit applicable',
        blocks: [
          { type: 'paragraph', text: 'CinéMax se réserve le droit de faire évoluer les présentes CGU à tout moment pour refléter les changements du service, de la réglementation, ou des pratiques du secteur. La version applicable est celle publiée sur cette page à la date de votre consultation.' },
          { type: 'paragraph', text: 'Notification : en cas de modification substantielle, nous informerons les utilisateurs par e-mail ou par notification sur la Plateforme au moins 15 jours avant l’entrée en vigueur des nouvelles conditions.' },
          { type: 'paragraph', text: 'Droit applicable : les présentes CGU sont soumises au droit applicable dans le pays d’établissement de l’éditeur. En cas de litige, les parties s’engagent à rechercher en premier lieu une solution amiable.' },
          { type: 'paragraph', text: 'Médiation : à défaut de résolution amiable dans un délai de 60 jours, l’utilisateur peut recourir gratuitement à un médiateur de la consommation avant toute action en justice. Les tribunaux compétents seront ceux du ressort de l’éditeur.' },
          { type: 'paragraph', text: 'Pour toute question relative à ces conditions, contactez-nous à cinemax.app221@gmail.com.', muted: true },
        ],
      },
      {
        id: 'mineurs',
        title: 'Protection des mineurs',
        blocks: [
          { type: 'paragraph', text: 'CinéMax s’engage à protéger les mineurs et à leur offrir un environnement de navigation sûr et adapté. Certaines œuvres disponibles sur la plateforme sont classées avec des avertissements de contenu et ne sont pas destinées aux enfants.' },
          { type: 'paragraph', text: 'Classification par âge : les œuvres sont classées selon des recommandations d’âge (Tous publics, 10+, 12+, 16+, Interdit aux moins de 18 ans). Ces classifications sont indicatives et visent à guider les parents dans leur rôle éducatif.' },
          { type: 'paragraph', text: 'Contrôle parental : nous encourageons les parents à utiliser les fonctionnalités de contrôle parental disponibles sur leurs appareils et navigateurs pour superviser l’accès des mineurs à notre plateforme.' },
          { type: 'paragraph', text: 'Inscription des mineurs : la création d’un compte par un mineur de moins de 13 ans nécessite le consentement explicite d’un parent ou d’un tuteur légal.' },
        ],
      },
      {
        id: 'accessibilite',
        title: 'Accessibilité',
        blocks: [
          { type: 'paragraph', text: 'CinéMax s’engage à rendre son service accessible à toutes les personnes, y compris celles en situation de handicap, conformément aux bonnes pratiques d’accessibilité numérique.' },
          { type: 'paragraph', text: 'Mesures en place :' },
          {
            type: 'list',
            items: [
              'Navigation au clavier pour les utilisateurs ne pouvant pas utiliser de souris.',
              'Contraste des couleurs conforme aux standards WCAG 2.1 niveau AA.',
              'Sous-titres disponibles pour certaines œuvres du catalogue.',
              'Descriptions audio pour les utilisateurs malvoyants (en cours de déploiement).',
              'Structure sémantique du code HTML pour les lecteurs d’écran.',
            ],
          },
          { type: 'paragraph', text: 'Si vous rencontrez un obstacle d’accessibilité, contactez-nous à cinemax.app221@gmail.com.', muted: true },
        ],
      },
    ],
  },
} satisfies Record<string, LegalDocument>;