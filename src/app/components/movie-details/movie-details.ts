import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { MovieServices } from '../../services/movie-services';

@Component({
  standalone: true,
  selector: 'app-movie-details',
  templateUrl: './movie-details.html',
  styleUrls: ['./movie-details.scss'],
  imports: [CommonModule],
})
export class MovieDetailsComponent implements OnInit {
  a_movie: any;

  constructor(
    private route: ActivatedRoute,
    private movieService: MovieServices
  ) {}

  ngOnInit() {
    const imdbID = this.route.snapshot.paramMap.get('id');
    if (imdbID) {
      this.movieService.getMovieById(imdbID).subscribe((data) => {
        this.a_movie = data;
      });
    }
  }
}
