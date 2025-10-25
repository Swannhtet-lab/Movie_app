import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MovieServices } from '../../services/movie-services';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-movie-list',
  imports: [CommonModule ,FormsModule],
  templateUrl: './movie-list.html',
  styleUrl: './movie-list.scss',
})
export class MovieList {
  movies: any[] = [];
  searchTerm: string = '';
  currentPage: number = 1;
  totalResults: number = 0;
  totalPages: number = 10;   

  randomSearchTerms = [
    'avengers', 'batman', 'spider', 'superman', 'mission', 'matrix',
    'fast', 'frozen', 'transformers', 'star', 'pirates', 'toy', 'guardians',
    'jurassic', 'thor', 'doctor', 'deadpool', 'iron', 'captain', 'wonder'
  ];

  constructor(private movieService: MovieServices) {}

  ngOnInit(): void {
    this.loadRandomMovies();
  }

  getRandomSearchTerm(): string {
    const randomIndex = Math.floor(Math.random() * this.randomSearchTerms.length);
    return this.randomSearchTerms[randomIndex];
  }

  loadRandomMovies(): void {
    this.searchTerm = this.getRandomSearchTerm();
    this.movieService.getMovies(this.searchTerm, 1).subscribe((res: any) => {
      if (res.Response === 'True') {
        this.movies = res.Search;
      } else {
        this.movies = [];
      }
    });
  }

  nextPage(): void {
    this.currentPage++;
    this.loadRandomMovies();
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadRandomMovies();
    }
  }
  
  filteredMovies: any[] = [];
  genres: string[] = [];
  years: string[] = [];

  selectedGenre: string = '';
  selectedYear: string = '';

  

  loadMovies(searchTerm: string) {
    this.movieService.getMovies(searchTerm).subscribe((res: any) => {
      if (res.Response === 'True') {
        const movieRequests = res.Search.map((movie: any) =>
          this.movieService.getMovieDetails(movie.imdbID)
        );
       forkJoin<any[]>(movieRequests).subscribe((details: any[]) => {
        this.movies = details;
        this.filteredMovies = [...this.movies];
        this.extractFilterOptions();
        });
      }
    });
  }

  extractFilterOptions() {
    const genreSet = new Set<string>();
    const yearSet = new Set<string>();

    this.movies.forEach(movie => {
      if (movie.Genre) {
        movie.Genre.split(',').forEach((g: string) => genreSet.add(g.trim()));
      }
      if (movie.Year) {
        yearSet.add(movie.Year.split('–')[0]); // handle ranges like "1999–"
      }
    });

    this.genres = Array.from(genreSet);
    this.years = Array.from(yearSet).sort((a, b) => Number(b) - Number(a));
  }

  applyFilters() {
    this.filteredMovies = this.movies.filter(movie => {
      const genreMatch = this.selectedGenre
        ? movie.Genre?.includes(this.selectedGenre)
        : true;
      const yearMatch = this.selectedYear
        ? movie.Year?.startsWith(this.selectedYear)
        : true;
      return genreMatch && yearMatch;
    });
  }

  clearFilters() {
    this.selectedGenre = '';
    this.selectedYear = '';
    this.filteredMovies = [...this.movies];
  }
}