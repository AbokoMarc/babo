BABO - Jeu Crash à argent fictif

DESCRIPTION
BABO est un jeu Crash de démonstration synchronisé entre plusieurs appareils.

FICHIERS DU PROJET

  index.html
    Page principale du jeu.
    Affiche les tours, les cotes et les résultats.

  watch.html
    Page de surveillance.
    Affiche les informations du tour en cours.
    Permet de consulter la cote pré-calculée en mode démonstration.

  api/round.js
    API centrale du projet.
    Fournit les informations des tours.
    Synchronise les données entre les appareils.
    Peut transmettre previewAt en mode aperçu.

SYNCHRONISATION

Les deux pages utilisent la même API.

Page principale :
  /api/round

Page de surveillance :
  /api/round?preview=1

Le paramètre preview=1 active l'affichage de la cote
pré-calculée dans watch.html.

INSTALLATION ET DÉPLOIEMENT

1. Importer le projet sur GitHub.
2. Connecter le dépôt à Vercel.
3. Ouvrir les paramètres du projet Vercel.
4. Aller dans Environment Variables.
5. Ajouter la variable :

   BABO_SECRET

6. Définir une longue valeur secrète aléatoire.
7. Redéployer le projet.

UTILISATION

Page principale :
  https://ton-projet.vercel.app/

Page de surveillance :
  https://ton-projet.vercel.app/watch.html

IMPORTANT

Le mode preview est destiné exclusivement à la démonstration
et aux tests avec de l'argent fictif.

Le résultat pré-calculé est accessible via l'API avec
le paramètre preview=1.

Ne pas utiliser cette fonctionnalité avec de l'argent réel.
Ne pas considérer le paramètre preview comme une protection
de sécurité.

Sans BABO_SECRET, l'API ne peut pas calculer les tours.
