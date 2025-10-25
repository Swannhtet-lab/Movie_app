import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MovieServices } from '../../services/movie-services';
import { RouterModule } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
@Component({
  standalone: true,
  selector: 'app-home',
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
  imports: [CommonModule, FormsModule, RouterModule],
})
export class HomeComponent implements OnInit {
  @ViewChild('scrollContainer') scrollContainer!: ElementRef;
  filteredMovies: any[] = [];
  movies: any[] = [];          // featured
  searchedMovies: any[] = [];  // searched  
  searchTerm: string = '';

  defaultTitles = [
    'Avengers', 'Batman', 'Spiderman', 'Iron Man', 'Superman',
    'Naruto', 'One Piece', 'Inception', 'Matrix', 'Frozen', 'hero', 'scary', 'dinosaur'
  ];

  constructor(private movieService: MovieServices) {}

  ngOnInit() {
    // run both and wait for results
    forkJoin({
      defaults: this.loadDefaultMovies(),      // Observable<any[]>
      random: this.loadRandomMovies()          // Observable<{Search:any[], totalResults:number}>
    }).subscribe(({ defaults, random }) => {
      // prefer random results for featured, fall back to defaults
      const base = random.Search && random.Search.length ? random.Search : defaults;
      this.totalResults = random.totalResults || 0;

      // enrich with full details (so Genre is available) then set filtered list
      this.enrichMoviesWithDetails(base).subscribe(enriched => {
        this.movies = enriched;
        this.loadFilteredMovies();
      });
    });
  }

  enrichMoviesWithDetails(movies: any[]) {
    if (!movies || !movies.length) return of([]);
    const requests = movies.map(m =>
      this.movieService.getMovieById(m.imdbID).pipe(
        map((details: any) => ({ ...m, ...details })),
        catchError(() => of(m))
      )
    );
    return forkJoin(requests);
  }

  loadDefaultMovies() {
    const requests = this.defaultTitles.map(title =>
      this.movieService.searchMovies(title).pipe(
        map((data: any) =>
          data.Response === 'True' ? (data.Search ? data.Search[0] : data) : null
        ),
        catchError(() => of(null))
      )
    );

    return forkJoin(requests).pipe(
      map((results: any[]) => results.filter(Boolean))
    );
  }


  searchMovies() {
    if (!this.searchTerm.trim()) return;

    this.movieService.searchMovies(this.searchTerm).subscribe((data) => {
      const results = data.Response === 'True' ? data.Search : [];
      // enrich search results so filter works across search too
      this.enrichMoviesWithDetails(results).subscribe(enriched => {
        this.searchedMovies = enriched;
      });
    });
  }

  ngAfterViewInit() {
    this.startAutoScroll();
  }

  startAutoScroll() {
    setInterval(() => {
      const container = this.scrollContainer.nativeElement;
      container.scrollLeft += 220;
      if (container.scrollLeft + container.clientWidth >= container.scrollWidth) {
        container.scrollLeft = 0;
      }
    }, 2000);
  }
 
  page = 1; // current page
  totalResults = 0;

  // random keywords
  randomKeywords = ['love', 'war', 'king', 'girl', 'man', 'life', 'world', 'hero', 'dark', 'dream'];

  // Load random movies
  loadRandomMovies(page = 1) {
    const randomWord = this.randomKeywords[Math.floor(Math.random() * this.randomKeywords.length)];
    return this.movieService.searchMoviesByPage(randomWord, page).pipe(
      map((data: any) =>
        data.Response === 'True'
          ? { Search: data.Search || [], totalResults: parseInt(data.totalResults || '0', 10) }
          : { Search: [], totalResults: 0 }
      ),
      catchError(() => of({ Search: [], totalResults: 0 }))
    );
  
  }
  // Pagination
  nextPage() {
    this.page++;
    if (this.searchTerm.trim()) {
      this.searchMovies();
    } else {
      this.loadRandomMovies(this.page).subscribe(resp => {
        // enrich before assigning
        this.enrichMoviesWithDetails(resp.Search).subscribe(enriched => {
          this.movies = enriched;
          this.totalResults = resp.totalResults;
          this.loadFilteredMovies();
        });
      });
    }
  }

  prevPage() {
    if (this.page > 1) {
      this.page--;
      if (this.searchTerm.trim()) {
        this.searchMovies();
      } else {
        this.loadRandomMovies(this.page).subscribe(resp => {
          this.enrichMoviesWithDetails(resp.Search).subscribe(enriched => {
            this.movies = enriched;
            this.totalResults = resp.totalResults;
            this.loadFilteredMovies();
          });
        });
      }
    }
  }
  genres: string[] = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy',
  'Horror', 'Romance', 'Sci-Fi', 'Thriller', 'Animation'
];

selectedGenre: string = '';




loadFilteredMovies() {
    // initialize filteredMovies to full list
    this.filteredMovies = [...this.movies];
  }

filterByGenre() {
    const g = this.selectedGenre?.trim().toLowerCase();
    if (!g) {
      this.filteredMovies = [...this.movies];
      return;
    }
    this.filteredMovies = this.movies.filter(movie => {
      // movie.Genre might be a string like "Action, Adventure"
      if (!movie.Genre) return false;
      return movie.Genre
        .toLowerCase()
        .split(',')
        .map((a: string) => a.trim())
        .includes(g);
    });
  }

}
