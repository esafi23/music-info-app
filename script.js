document.addEventListener('DOMContentLoaded', () => {
    // artist dropdown and album info div
    const artistSelect = document.getElementById('artistSelect');
    const albumInfo = document.getElementById('albumInfo');

    // iTunes Search API: free, no API key, works from the browser (CORS enabled)
    const API_URL = 'https://itunes.apple.com/search';

    artistSelect.addEventListener('change', () => {
        const selectedArtist = artistSelect.value;
        if (selectedArtist) {
            fetchAlbums(selectedArtist);
        } else {
            albumInfo.innerHTML = '';
        }
    });

    // Fetch an artist's albums
    async function fetchAlbums(artist) {
        showMessage('Loading albums...');

        const url = `${API_URL}?term=${encodeURIComponent(artist)}&entity=album&attribute=artistTerm&limit=25`;

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Request failed with status ${response.status}`);
            }

            const data = await response.json();

            // keep only albums by the selected artist, newest first
            const albums = data.results
                .filter(album => album.artistName.toLowerCase() === artist.toLowerCase())
                .sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate));

            displayAlbums(albums);
        } catch (error) {
            console.error('Error fetching data:', error);
            showMessage('Could not load albums right now. Please try again later.');
        }
    }

    // Render album cards. User-facing text goes through textContent, never innerHTML.
    function displayAlbums(albums) {
        albumInfo.innerHTML = '';

        if (albums.length === 0) {
            showMessage('No albums found.');
            return;
        }

        albums.forEach(album => {
            const albumDiv = document.createElement('div');
            albumDiv.classList.add('album');

            const title = document.createElement('h3');
            title.textContent = album.collectionName;

            const year = document.createElement('p');
            year.textContent = new Date(album.releaseDate).getFullYear();

            const cover = document.createElement('img');
            // iTunes returns a 100x100 cover; request a sharper 300x300 version
            cover.src = album.artworkUrl100.replace('100x100', '300x300');
            cover.alt = `${album.collectionName} album cover`;
            cover.loading = 'lazy';

            albumDiv.append(cover, title, year);
            albumInfo.appendChild(albumDiv);
        });
    }

    function showMessage(text) {
        albumInfo.innerHTML = '';
        const p = document.createElement('p');
        p.textContent = text;
        albumInfo.appendChild(p);
    }
});
