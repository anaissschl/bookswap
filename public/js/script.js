// script.js
const books = [
    {
        title: "Le Petit Prince",
        author: "Antoine de Saint-Exupéry",
        description: "Un conte philosophique sur l'amitié et l'amour",
        image: "https://placehold.co/200x300?text=Petit+Prince"
    },
    {
        title: "1984",
        author: "George Orwell",
        description: "Un roman dystopique sur la surveillance de masse",
        image: "https://placehold.co/200x300?text=1984"
    },
    {
        title: "L'Étranger",
        author: "Albert Camus",
        description: "Un roman sur l'absurdité de l'existence",
        image: "https://placehold.co/200x300?text=L'Etranger"
    },
    {
        title: "Les Misérables",
        author: "Victor Hugo",
        description: "L'histoire de Jean Valjean dans la France du XIXe siècle",
        image: "https://placehold.co/200x300?text=Miserables"
    },
    {
        title: "Le Rouge et le Noir",
        author: "Stendhal",
        description: "L'ascension sociale de Julien Sorel",
        image: "https://placehold.co/200x300?text=Rouge+et+Noir"
    },
    {
        title: "Madame Bovary",
        author: "Gustave Flaubert",
        description: "Le roman d'une femme insatisfaite",
        image: "https://placehold.co/200x300?text=Bovary"
    }
];

function displayBooks(bookList) {
    const grid = document.querySelector('.books-grid');
    grid.replaceChildren();

    if (bookList.length === 0) {
        const message = document.createElement('p');
        message.className = 'col-12 py-4 text-center text-secondary';
        message.setAttribute('role', 'status');
        message.textContent = 'Aucun livre ne correspond à votre recherche.';
        grid.appendChild(message);
        return;
    }

    bookList.forEach(book => {
        // Colonne Bootstrap (c'est elle qui gère la largeur)
        const col = document.createElement('div');
        col.classList.add('col');

        col.innerHTML = `
            <div class="card book-card h-100 shadow-sm">
                <img src="${book.image}" alt="${book.title}"
                     class="card-img-top" style="height: 200px; object-fit: cover;">
                <div class="card-body">
                    <h3 class="card-title h5">${book.title}</h3>
                    <p class="card-text author fst-italic text-secondary">${book.author}</p>
                    <p class="card-text description">${book.description}</p>
                </div>
            </div>
        `;

        grid.appendChild(col);
    });
}

displayBooks(books);

function normalizeSearchText(text) {
    return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

const searchForm = document.querySelector('form[role="search"]');
const searchInput = document.querySelector('#search');

searchForm.addEventListener('submit', event => {
    event.preventDefault();

    const query = normalizeSearchText(searchInput.value);
    const matchingBooks = books.filter(book =>
        normalizeSearchText(`${book.title} ${book.author}`).includes(query)
    );

    displayBooks(matchingBooks);
});

// Enveloppe la géolocalisation (basée sur des callbacks) dans une Promise
function getPosition() {
    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject);
    });
}

async function setLocationMenuItem() {
    const item = document.getElementById('location-item');

    try {
        // 1. Position géographique actuelle
        const position = await getPosition();
        const { latitude, longitude } = position.coords;

        // 2. Appel de l'API externe (reverse geocoding)
        const url = `https://api.bigdatacloud.net/data/reverse-geocode-client` +
                    `?latitude=${latitude}&longitude=${longitude}&localityLanguage=fr`;
        const response = await fetch(url);
        const data = await response.json();

        // 3. Affichage : région, pays
        item.textContent = `📍 ${data.principalSubdivision}, ${data.countryName}`;
    } catch (error) {
        console.error('Localisation impossible :', error);
        item.textContent = '📍 Position indisponible';
    }
}

setLocationMenuItem();



// Question 03
const CACHE_KEY = 'userLocation';
const MAX_AGE = 24 * 60 * 60 * 1000; // 24 heures en millisecondes

// Retourne le texte en cache s'il a moins de 24h, sinon null
function getCachedLocation() {
    try {
        const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
        if (cached && Date.now() - cached.timestamp < MAX_AGE) {
            return cached.label;
        }
    } catch (e) {
        // JSON invalide : on ignore et on refera l'appel
    }
    return null;
}

// Enregistre le texte avec la date de l'appel
function saveLocation(label) {
    localStorage.setItem(CACHE_KEY, JSON.stringify({
        label: label,
        timestamp: Date.now()
    }));
}

async function setLocationMenuItem() {
    const item = document.getElementById('location-item');

    // 1. Cache valide ? On affiche et on s'arrête : aucun appel API
    const cachedLabel = getCachedLocation();
    if (cachedLabel) {
        item.textContent = cachedLabel;
        return;
    }

    // 2. Sinon : géolocalisation + appel API
    try {
        const position = await getPosition();
        const { latitude, longitude } = position.coords;

        const url = `https://api.bigdatacloud.net/data/reverse-geocode-client` +
                    `?latitude=${latitude}&longitude=${longitude}&localityLanguage=fr`;
        const response = await fetch(url);
        const data = await response.json();

        const label = `📍 ${data.principalSubdivision}, ${data.countryName}`;
        item.textContent = label;

        // 3. On mémorise pour les 24 prochaines heures
        saveLocation(label);
    } catch (error) {
        console.error('Localisation impossible :', error);
        item.textContent = '📍 Position indisponible';
    }
}

setLocationMenuItem();