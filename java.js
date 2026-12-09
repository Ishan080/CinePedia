const APILINK='https://api.themoviedb.org/3/discover/movie?sort_by=popularity.desc&api_key=0c015ee62e3c34c71524a6fe6f9d451b&page=1'
const IMGPATH='https://image.tmdb.org/t/p/w1280'
const SEARCHAPI='https://api.themoviedb.org/3/search/movie?&api_key=0c015ee62e3c34c71524a6fe6f9d451b&query='

const main=document.getElementById('section')
const form=document.getElementById('form')
const search=document.getElementById('query')

returnMovies(APILINK)
function returnMovies(url) {
    fetch(url)
       

     .then(res => res.json())
        .then(function(data) {
            console.log(data.results);

            data.results.forEach(element => {
                const div_card = document.createElement('div');
                div_card.setAttribute('class','card')

                const div_row = document.createElement('div');
                div_row.setAttribute('class','row')

                const div_column = document.createElement('div');
                div_column.setAttribute('class','column')

                const image = document.createElement('img');
                image.setAttribute('class','thumbnail')
                image.setAttribute('id','image')

                const title = document.createElement('h3');
                const center = document.createElement('center');
                title.textContent = element.title
                image.src= element.poster_path ? IMGPATH+element.poster_path : ''
                image.alt = element.title

                const poster = document.createElement('div');
                poster.setAttribute('class','poster')
                poster.tabIndex = 0

                const overlay = document.createElement('div');
                overlay.setAttribute('class','overlay')

                const year = element.release_date ? element.release_date.slice(0,4) : 'N/A'
                const rating = element.vote_average ? element.vote_average.toFixed(1) : 'N/A'

                const meta = document.createElement('p');
                meta.setAttribute('class','meta')
                meta.textContent = '★ ' + rating + '  |  ' + year

                const desc = document.createElement('p');
                desc.setAttribute('class','desc')
                desc.textContent = element.overview || 'No description available.'

                overlay.appendChild(meta)
                overlay.appendChild(desc)
                poster.appendChild(image)
                poster.appendChild(overlay)
                center.appendChild(poster)
                div_card.appendChild(center)
                div_card.appendChild(title)

                const link = document.createElement('a');
                link.setAttribute('class','card-link')
                link.href = 'movie.html?id=' + element.id
                link.appendChild(div_card)
                div_column.appendChild(link)
                div_row.appendChild(div_column)
                main.appendChild(div_row)
            });
        });
}
form.addEventListener("submit",(e)=>
{
    e.preventDefault()
    main.innerHTML=''

    const searchItem=search.value;
    if(searchItem){
        returnMovies(SEARCHAPI + searchItem)
        search.value=''
    }
})