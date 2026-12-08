BABO - jeu Crash a argent fictif, synchronise entre appareils

Fichiers
  index.html     page de jeu (mises, encaissement)
  watch.html     ecran de suivi (meme tour en direct, sans mises)
  api/round.js   fonction serveur : decide du tour pour tout le monde

Deploiement
  1. Mets ce dossier sur Vercel (commande "vercel" dans le dossier, ou import depuis GitHub).
  2. Dans Vercel > Settings > Environment Variables, ajoute BABO_SECRET avec une longue valeur aleatoire.
  3. Redeploie. Ouvre /  sur un appareil et /watch.html sur l'autre.

Le point d'explosion du tour en cours n'est jamais envoye avant l'explosion.
/watch.html verifie chaque tour apres coup : empreinte publiee avant, graine revelee apres.
Sans BABO_SECRET, le jeu ne demarre pas.
