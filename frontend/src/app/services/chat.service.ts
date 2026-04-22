import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ChatService {

  constructor(private http:HttpClient) { }
  sendMessage(message: string): Observable<any> {
  return this.http.post<any>('http://127.0.0.1:8000/chat/', {
     messages: [
      {
        role: 'user',
        content: message
      }
    ]
  });
}
}
