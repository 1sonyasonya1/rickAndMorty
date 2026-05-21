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

const input = document.querySelector('.search__input');
const cardsEl = document.querySelector('.cards');
const pageEl = document.querySelector('.search__page');
const btnNext = document.querySelector('.search__btn--next');
const btnPrev = document.querySelector('.search__btn--prev');

const rowPerPage = 20;

input.addEventListener('input', async () => {
    if (!input.value.trim()) {
        cardsEl.innerHTML = '';
        return;
        };
    try {
        await main(input.value);
    } catch (err) {
        console.log(err);
    }
})

btnNext.addEventListener('click', () => {
    
});

btnPrev.addEventListener('click', () => {
    
});

async function getCharacter(name) {
    const response = await fetch(`https://rickandmortyapi.com/api/character/?name=${name}`);
    if (!response.ok) {
        throw new HTTPError(response);
    }
    const data = await response.json();
    console.log(data);
    return data;
}

async function main(name) {
    const data = await getCharacter(name);
    const characterData = data.results;
    let currentPage = 1;

    function displayCharacters() {
        cardsEl.innerHTML = '';

        const start = currentPage * rowPerPage;
        const end = start + rowPerPage;
        const paginatedData = characterData.slice(start, end);

        paginatedData.forEach((el) => {
            const cardEl = document.createElement('div');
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
    };

    btnNext.addEventListener('click', () => {
        if(data.info.count > 20) {

        }
    });
    
    btnPrev.addEventListener('click', () => {
        if(data.info.prev === null) return;
    });
    
    displayCharacters();
};
