import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MovieServices {
  private apiKey = '559ff631'; 
  private baseUrl = 'https://www.omdbapi.com/';

  constructor(private http: HttpClient) {}

  searchMovies(title: string): Observable<any> {
    return this.http.get(`${this.baseUrl}?apikey=${this.apiKey}&s=${title}`);
  }

  getMovieById(id: string): Observable<any> {
  return this.http.get(`${this.baseUrl}?apikey=${this.apiKey}&i=${id}`);
}

  getMovies(searchTerm: string, page: number = 1): Observable<any> {
    return this.http.get(`${this.baseUrl}?apikey=${this.apiKey}&s=${searchTerm}&page=${page}`);
  }

  getMovieDetails(imdbID: string) {
  return this.http.get(`${this.baseUrl}?apikey=${this.apiKey}&i=${imdbID}`);
}
  searchMoviesByPage(searchTerm: string, page: number) {
  return this.http.get<any>(`${this.baseUrl}?apikey=${this.apiKey}&s=${searchTerm}&page=${page}`);
}
}


