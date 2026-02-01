const API_KEY = '6ac643d5f316bec7204d7a019ea3557c';
const image_path = 'https://image.tmdb.org/t/p/original';

const input = document.querySelector('.search input');
const btn = document.querySelector('.search button');

const favorite_row = document.querySelector('.favorite .movies-row');
const trending_row = document.querySelector('.trending .movies-row');
const popular_row = document.querySelector('.popular .movies-row');

const popup_container = document.querySelector('.popup-container');
const genreBtns = document.querySelectorAll('.genre');
const genreSection = document.querySelector('.genre-results');
const genreRow = document.getElementById('genreRow');
const genreTitle = document.getElementById('genreTitle');
const trending_el = document.querySelector('.trending .movies-grid')


/* ================= HERO ================= */
const hero = document.querySelector('.hero');
const hero_title = document.getElementById('hero-title');
const hero_overview = document.getElementById('hero-overview');

/* ================= AUTH ================= */
const authOverlay = document.getElementById('authOverlay');
const loginBtn = document.querySelector('.login-btn');
const avatar = document.querySelector('.avatar');
const authClose = document.querySelector('.auth-close');
const loginTab = document.getElementById('loginTab');
const signupTab = document.getElementById('signupTab');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');

loginBtn.addEventListener('click', () => authOverlay.classList.remove('hidden'));
authClose.addEventListener('click', () => authOverlay.classList.add('hidden'));

loginTab.addEventListener('click', () => switchAuth('login'));
signupTab.addEventListener('click', () => switchAuth('signup'));

function switchAuth(type) {
  if (type === 'login') {
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
  } else {
    signupTab.classList.add('active');
    loginTab.classList.remove('active');
    signupForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
  }
}

loginForm.addEventListener('submit', e => {
  e.preventDefault();
  authOverlay.classList.add('hidden');
  loginBtn.classList.add('hidden');
  avatar.classList.remove('hidden');
});

signupForm.addEventListener('submit', e => {
  e.preventDefault();
  authOverlay.classList.add('hidden');
  loginBtn.classList.add('hidden');
  avatar.classList.remove('hidden');
});

/* ================= FETCH ================= */
async function fetchJSON(url) {
  const resp = await fetch(url);
  return resp.json();
}

async function get_trending_movies() {
  const data = await fetchJSON(`https://api.themoviedb.org/3/trending/movie/day?api_key=${API_KEY}`);
  return data.results;
}

async function get_popular_movies() {
  const data = await fetchJSON(`https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}`);
  return data.results;
}
async function get_movies_by_genre(genreId) {
  const data = await fetchJSON(
    `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}&with_genres=${genreId}`
  );
  return data.results;
}
async function get_movies_by_search(query) {
  const data = await fetchJSON(`https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${query}`);
  return data.results;
}

async function get_movie_by_id(id) {
  const data = await fetchJSON(`https://api.themoviedb.org/3/movie/${id}?api_key=${API_KEY}`);
  return data;
}

async function get_movie_trailer(id) {
  const data = await fetchJSON(`https://api.themoviedb.org/3/movie/${id}/videos?api_key=${API_KEY}`);
  return data.results.length ? data.results[0].key : null;
}



/* ================= RENDER ================= */
function createCard(movie) {
  return `
    <div class="card" data-id="${movie.id}">
      <img src="${image_path + movie.poster_path}" />
      <div class="card-info">
        <h3>${movie.title}</h3>
        <span>⭐ ${movie.vote_average.toFixed(1)}</span>
      </div>
    </div>
  `;
}

function renderRow(row, movies) {
  row.innerHTML = movies.map(createCard).join('');
  add_card_click_events(row.querySelectorAll('.card'));
}

/* ================= HERO ================= */
function setHero(movie) {
  hero.style.backgroundImage = `url(${image_path + movie.backdrop_path})`;
  hero_title.textContent = movie.title;
  hero_overview.textContent = movie.overview;
}

/* ================= POPUP ================= */
function add_card_click_events(cards) {
  cards.forEach(card => {
    card.addEventListener('click', () => show_popup(card.dataset.id));
  });
}

async function show_popup(movie_id) {
  const movie = await get_movie_by_id(movie_id);
  const trailer = await get_movie_trailer(movie_id);

  popup_container.classList.add('show-popup');

  popup_container.innerHTML = `
    <div class="popup">
      <span class="close"><i class="fa-solid fa-x"></i></span>

      <div>
        <div class="popup-poster">
          <img src="${image_path + movie.poster_path}">
        </div>
        <div class="fav">
       <span class="heart-icon">
       <i class="fa-solid fa-heart"></i>
       </span>
        <p> Add to Favorites</p>
        </div>
      </div>

      <div>
        <h1>${movie.title}</h1>
        <h3>${movie.tagline || ''}</h3>

        <div class="meta">
          <span>⭐ ${movie.vote_average.toFixed(1)}</span>
          <span>${movie.runtime} mins</span>
          <span>${movie.release_date}</span>
          <span>${movie.spoken_languages[0]?.name || ''}</span>
        </div>

        <div class="genres">
          ${movie.genres.map(g => `<span>${g.name}</span>`).join('')}
        </div>

        <p style="margin-top:.8rem; line-height:1.6; color:#ddd">${movie.overview}</p>

        ${
          trailer
            ? `<iframe src="https://www.youtube.com/embed/${trailer}" allowfullscreen></iframe>`
            : `<p style="margin-top:1rem;color:#aaa">No trailer available.</p>`
        }
      </div>
    </div>
  `
  popup_container.querySelector('.close').addEventListener('click', () => {
    popup_container.classList.remove('show-popup');
  });
 const heart_icon = popup_container.querySelector('.heart-icon');

// set initial state
if (get_LS().includes(movie_id)) {
  heart_icon.classList.add('change-color');
}

heart_icon.addEventListener('click', async (e) => {
  e.stopPropagation();

  if (heart_icon.classList.contains('change-color')) {
    remove_LS(movie_id);
    heart_icon.classList.remove('change-color');
    remove_favorite_card(movie_id);
  } else {
    add_to_LS(movie_id);
    heart_icon.classList.add('change-color');
    add_favorite_card(movie);
  }
});
}
/* ================= FAVORITES (LOCAL STORAGE) ================= */
function get_LS() {
  return JSON.parse(localStorage.getItem('movie-id')) || [];
}
function add_to_LS(id) {
  const ids = get_LS();
  if (!ids.includes(id)) localStorage.setItem('movie-id', JSON.stringify([...ids, id]));
}

function remove_LS(id) {
  const ids = get_LS();
  localStorage.setItem('movie-id', JSON.stringify(ids.filter(e => e !== id)));
}

async function fetch_favorites() {
  const ids = get_LS();
  favorite_row.innerHTML = '';

  for (let id of ids) {
    const movie = await get_movie_by_id(id);
     add_favorite_card(movie);
  }

  add_card_click_events(favorite_row.querySelectorAll('.card'));
}
function add_favorite_card(movie) {
  if (favorite_row.querySelector(`[data-id="${movie.id}"]`)) return;
  favorite_row.insertAdjacentHTML('afterbegin', createCard(movie));
  add_card_click_events(favorite_row.querySelectorAll('.card'));
}

function remove_favorite_card(movie_id) {
  const card = favorite_row.querySelector(`[data-id="${movie_id}"]`);
  if (card) card.remove();
}


/* ================= SEARCH ================= */
btn.addEventListener('click', async () => {
  const data = await get_movies_by_search(input.value);
  renderRow(trending_row, data);
});
genreBtns.forEach(btn => {
  btn.addEventListener('click', async () => {
    genreBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    if (btn.dataset.id === 'all') {
      fetch_favorites();
      return;
    }

    const movies = await get_movies_by_genre(btn.dataset.id);
    genreTitle.textContent = `${btn.textContent} Movies`;
    genreSection.classList.remove('hidden');
    renderRow(genreRow, movies);
  });
});


/* ================= INIT ================= */
async function init() {
  const trending = await get_trending_movies();
  const popular = await get_popular_movies();

  renderRow(trending_row, trending.slice(0, 20));
  renderRow(popular_row, popular.slice(0, 20));

  setHero(trending[0]);
  fetch_favorites();
}

init();
add_to_dom_trending()
    async function add_to_dom_trending () {

        const data = await get_trending_movies()
        console.log(data)
       
        //this will give us only 20 results of trending movies
        trending_el.innerHTML = data.slice(0, 20).map(e => {
            return `
             <div class="card" data-id="${e.id}">
                <div class="img">
                <img src="${image_path + e.poster_path}" alt="">
                </div>
                <div class="info">
                    <h2>${e.title}</h2>
                    <div class="single-info">
                        <span>Rate:</span>
                        <span>${e.vote_average}</span>
                    </div>
                    <div class="single-info">
                        <span>Release Date:</span>
                        <span>${e.release_date}</span>
                    </div>
                </div>
            </div>
            `
        }). join('');
        
  const cards = trending_el.querySelectorAll('.card');
  add_click_effect_to_card(cards);
    }
