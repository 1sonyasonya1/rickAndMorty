// Errors
class BaseError extends Error {
    constructor(message) {
        super(message);
        this.name = this.constructor.name;
    }
}

class HTTPError extends BaseError {
    constructor(response) {
        super(`HTTP Error: ${response.status}`);
    }
}

class NextPageNotExist extends BaseError {
    constructor() {
        super(`Next page not exist`);
    }
}

class PrevPageNotExist extends BaseError {
    constructor() {
        super(`Previous page not exist`);
    }
}


// Data source
const baseURL = 'https://rickandmortyapi.com/api/character/'


async function get(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new HTTPError(response);
    }
    return response
}

async function getCharacters(name, page = 1) {
    const response = await get(`${baseURL}?page=${page}&name=${name}`);
    const data = await response.json();
    return data;
}

async function getCharacterById(id) {
    const response = await get(`${baseURL}${id}`);
    const raw = await response.text();
    const character = JSON.parse(raw);
    return JSON.stringify(character, null, 2);
}


// Business logic
class PaginationService {
    async new(name) {
        try {
            const characters = await getCharacters(name);
            this.page = 1;
            this.pages = characters.info.pages;
            this.name = name;
            return characters.results;
        } catch {
            return null;
        }
    }

    async next() {
        if (this.page >= this.pages) {
            throw new NextPageNotExist;
        }

        const characters = await getCharacters(this.name, this.page + 1);
        this.page++;

        return characters.results;
    }

    async prev() {
        if (this.page === 1) {
            throw new PrevPageNotExist;
        }

        const characters = await getCharacters(this.name, this.page - 1);
        this.page--;
        return characters.results;
    }

    get isFirst() {
        return this.page === 1;
    }

    get isLast() {
        return this.pages === this.page;
    }
}

const pagination = new PaginationService;


// Render
const btnNext = document.querySelector('.search__btn--next');
const btnPrev = document.querySelector('.search__btn--prev');
const cardsEl = document.querySelector('.cards');
const input = document.querySelector('.search__input');
const json = document.querySelector('.json__obj');
const pageEl = document.querySelector('.search__page');
let debounce;

function render(character) {
    cardsEl.innerHTML = '';
    json.textContent = '';
    character.forEach((el) => {
        const cardEl = document.createElement('div');
        cardEl.dataset.characterId = el.id;
        cardEl.classList.add('card');
        cardsEl.append(cardEl);

        const img = document.createElement('img');
        img.classList.add('card__img');
        img.src = el.image;

        const p = document.createElement('p');
        p.classList.add('card__title');
        p.textContent = el.name;

        cardEl.append(img);
        cardEl.append(p);
    });

    switchBtns();
    renderPagination();
}

function switchBtns() {
    btnPrev.disabled = pagination.isFirst;
    btnNext.disabled = pagination.isLast;
}

function renderPagination() {
    pageEl.textContent = `Page ${pagination.page} of ${pagination.pages}`
}

// UInterface
input.addEventListener('input', () => {
    clearTimeout(debounce);

    debounce = setTimeout(async () => {
        const currentInput = input.value.trim();
        if (!currentInput) return;

        cardsEl.textContent = 'Loading...';
        try {
            const character = await pagination.new(currentInput);
            if (input.value.trim() !== currentInput) return;
            if (character === null) {
                cardsEl.textContent = 'Not found';
                return;
            }
            render(character);
        }
        catch (err) {
            if (input.value.trim() !== currentInput) return;
            cardsEl.textContent = 'Failed to load, please try again';
        }
    }, 400)
})

btnNext.addEventListener('click', async (event) => {
    let currentCardEl = cardsEl.innerHTML;
    try {
        cardsEl.textContent = 'Loading...';
        const character = await pagination.next();
        render(character);
    } catch (err) {
        if (err instanceof NextPageNotExist) {
            switchBtns();
        };
        cardsEl.innerHTML = currentCardEl;
    }
});

btnPrev.addEventListener('click', async (event) => {
    let currentCardEl = cardsEl.innerHTML;
    try {
        cardsEl.textContent = 'Loading...';
        const character = await pagination.prev();
        render(character);
    } catch (err) {
        if (err instanceof PrevPageNotExist) return;
        cardsEl.innerHTML = currentCardEl;
    }
});

cardsEl.addEventListener('click', async (event) => {
    json.textContent = '';
    const card = event.target.closest('.card');
    if (!card) return;

    const id = card.dataset.characterId;
    json.textContent = 'Loading...'
    json.textContent = await getCharacterById(id);
});