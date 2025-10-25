import { Component } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { FormsModule } from '@angular/forms';
import { MovieServices } from '../../services/movie-services';

@Component({
  selector: 'app-move-search',
  imports: [CommonModule , FormsModule],
  templateUrl: './move-search.html',
  styleUrl: './move-search.scss',
})
export class MoveSearch {
searchTerm = '';
  Allmovies: any[] = [];
  errorMessage = '';

  constructor(private movieServices: MovieServices) {}

  onSearch() {
    if (!this.searchTerm.trim()) return;
    this.movieServices.searchMovies(this.searchTerm).subscribe((data) => {
      if (data.Response === 'True') {
        this.Allmovies = data.Search.slice(0, 100); 
        this.errorMessage = '';
      } else {
        this.Allmovies = [];
        this.errorMessage = 'No movies found.';
      }
    });
  }

}
