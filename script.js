document.addEventListener('DOMContentLoaded', () => {

    const searchButton = document.getElementById('search-button');
    const pokemonInput = document.getElementById('pokemon-input');
    const pokemonInfoDiv = document.getElementById('pokemon-info');
    const historyList = document.getElementById('history-list');

    // LISTA E PAGINAÇÃO
    const pokemonListDiv = document.getElementById("pokemon-list");
    const loadMoreBtn = document.getElementById("load-more");
    let offset = 0;
    const limit = 150;

    // HISTÓRICO
    const searchHistory = [];

    // ------------------------------------------
    // CORES + CLASSES CSS POR TIPO
    // ------------------------------------------
    const pokemonTypes = {
        normal:  "#A8A77A",
        fire:    "#EE8130",
        water:   "#6390F0",
        electric:"#F7D02C",
        grass:   "#7AC74C",
        ice:     "#96D9D6",
        fighting:"#C22E28",
        poison:  "#A33EA1",
        ground:  "#E2BF65",
        flying:  "#A98FF3",
        psychic: "#F95587",
        bug:     "#A6B91A",
        rock:    "#B6A136",
        ghost:   "#735797",
        dragon:  "#6F35FC",
        dark:    "#705746",
        steel:   "#B7B7CE",
        fairy:   "#D685AD"
    };

    // ------------------------------------------
    // BUSCA
    // ------------------------------------------
    searchButton.addEventListener('click', () => {
        const pokemonNameOrId = pokemonInput.value.toLowerCase().trim();
        
        if (pokemonNameOrId) {
            fetchPokemon(pokemonNameOrId);
        } else {
            pokemonInfoDiv.innerHTML = '<p>Por favor, digite o nome ou ID do Pokémon.</p>';
        }
    });

    async function fetchPokemon(query) {
        pokemonInfoDiv.innerHTML = '<p>Carregando...</p>';
        
        try {
            const apiUrl = `https://pokeapi.co/api/v2/pokemon/${query}`;
            const response = await fetch(apiUrl);

            if (!response.ok) throw new Error('Pokémon não encontrado!');

            const data = await response.json();
            addToHistory(data.name);
            displayPokemon(data);

        } catch (error) {
            pokemonInfoDiv.innerHTML = `<p class="text-danger">Erro: ${error.message}</p>`;
        }
    }

    // ------------------------------------------
    // EXIBIR DETALHES DO POKÉMON
    // ------------------------------------------
    function displayPokemon(pokemon) {

    const mainType = pokemon.types[0].type.name;

    const types = pokemon.types
        .map(t => t.type.name.charAt(0).toUpperCase() + t.type.name.slice(1))
        .join(', ');

    // MÁXIMO TEÓRICO DAS BASE STATS (geralmente 255)
    const maxStat = 255;

    // Criar barras de status
    let statsHTML = "";
    pokemon.stats.forEach(stat => {
        const statName = stat.stat.name.toUpperCase();
        const value = stat.base_stat;
        const percent = (value / maxStat) * 100;

        statsHTML += `
            <div class="mb-2">
                <strong>${statName}: ${value}</strong>
                <div class="progress" style="height: 12px;">
                    <div class="progress-bar" role="progressbar"
                        style="width: ${percent}%; background-color: #444;"
                        aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="${maxStat}">
                    </div>
                </div>
            </div>
        `;
    });

    pokemonInfoDiv.innerHTML = `
        <div id="pokemon-card" class="p-3 rounded text-white type-${mainType}">
            <h2 class="text-center text-capitalize">${pokemon.name} (#${pokemon.id})</h2>

            <img src="${pokemon.sprites.front_default}"
                class="d-block mx-auto bg-white rounded p-2"
                alt="${pokemon.name}">

            <p><strong>Tipo(s):</strong> ${types}</p>
            <p><strong>Altura:</strong> ${pokemon.height / 10} m</p>
            <p><strong>Peso:</strong> ${pokemon.weight / 10} kg</p>

            <h4 class="mt-3">Estatísticas</h4>
            ${statsHTML}
        </div>
    `;
}

    // ------------------------------------------
    // HISTÓRICO
    // ------------------------------------------
    function addToHistory(name) {
        if (!searchHistory.includes(name)) searchHistory.push(name);
        displayHistory();
    }

    function displayHistory() {
        historyList.innerHTML = "";

        searchHistory.forEach(pokemonName => {
            const li = document.createElement("li");
            li.className = "list-group-item list-group-item-action text-capitalize";
            li.style.cursor = "pointer";
            li.textContent = pokemonName;

            li.addEventListener("click", () => {
                fetchPokemon(pokemonName.toLowerCase());
            });

            historyList.appendChild(li);
        });
    }

    // ------------------------------------------
    // LISTA DE POKÉMON
    // ------------------------------------------
    async function fetchPokemonList() {
        try {
            const url = `https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`;
            const response = await fetch(url);

            if (!response.ok) throw new Error("Erro ao carregar lista!");

            const data = await response.json();
            displayPokemonList(data.results);

        } catch (error) {
            console.error(error);
        }
    }

    function displayPokemonList(list) {
        list.forEach((pokemon, index) => {
            const pokemonId = offset + index + 1;

            const col = document.createElement("div");
            col.className = "col-6 col-md-4 col-lg-3";

            col.innerHTML = `
                <div class="card poke-card p-2 text-center" data-id="${pokemonId}">
                    <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemonId}.png"
                        class="card-img-top mx-auto"
                        style="width: 80px;">
                    <div class="card-body p-1">
                        <h6 class="card-title text-capitalize">${pokemon.name}</h6>
                    </div>
                </div>
            `;

            col.querySelector(".poke-card").addEventListener("click", () => {
                fetchPokemon(pokemonId);
                window.scrollTo({ top: 0, behavior: "smooth" });
            });

            pokemonListDiv.appendChild(col);
        });
    }

    loadMoreBtn.addEventListener("click", () => {
        offset += limit;
        fetchPokemonList();
    });

    fetchPokemonList();
});
