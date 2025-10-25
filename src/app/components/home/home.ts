import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MovieServices } from '../../services/movie-services';
import { RouterModule } from '@angular/router';
@Component({
  standalone: true,
  selector: 'app-home',
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
  imports: [CommonModule, FormsModule, RouterModule],
})
export class HomeComponent implements OnInit {
  @ViewChild('scrollContainer') scrollContainer!: ElementRef;
  
  movies: any[] = [];          // featured
  searchedMovies: any[] = [];  // searched
  searchTerm: string = '';

  defaultTitles = [
    'Avengers', 'Batman', 'Spiderman', 'Iron Man', 'Superman',
    'Naruto', 'One Piece', 'Inception', 'Matrix', 'Frozen', 'hero', 'scary', 'dinosaur'
  ];

  constructor(private movieService: MovieServices) {}

  ngOnInit() {
    this.loadDefaultMovies();
    this.loadRandomMovies();
  }

  loadDefaultMovies() {
    this.defaultTitles.forEach((title) => {
      this.movieService.searchMovies(title).subscribe((data) => {
        if (data.Response === 'True') {
          this.movies.push(data.Search ? data.Search[0] : data);
        }
      });
    });
  }

  searchMovies() {
    if (!this.searchTerm.trim()) return;

    this.movieService.searchMovies(this.searchTerm).subscribe((data) => {
      this.searchedMovies = data.Response === 'True' ? data.Search : [];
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
    this.movieService.searchMoviesByPage(randomWord, page).subscribe((data) => {
      if (data.Response === 'True') {
        this.movies = data.Search;
        this.totalResults = parseInt(data.totalResults);
        this.page = page;
      } else {
        this.movies = [];
      }
    });
  }


  // Pagination
  nextPage() {
    this.page++;
    if (this.searchTerm.trim()) {
      this.searchMovies();
    } else {
      this.loadRandomMovies(this.page);
    }
  }

  prevPage() {
    if (this.page > 1) {
      this.page--;
      if (this.searchTerm.trim()) {
        this.searchMovies();
      } else {
        this.loadRandomMovies(this.page);
      }
    }
  }
  
}
