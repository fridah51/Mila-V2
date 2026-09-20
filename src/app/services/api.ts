import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

@Service()
export class ApiS {

  private http: HttpClient= inject(HttpClient)

  // url:string = "http://127.0.0.1:8005"
  url:string = "http://64.226.107.95:8005"
  
  // public QueryOptions = `?$format=application/json;odata.metadata=none`

  
  str_quiz(){
    return this.url , this.http.get( this.url + "/string-quiz") 
  };

  str_flash(){
    return this.url , this.http.get( this.url + "/string-flash") 
  }

  math_quiz(){
    return this.url , this.http.get( this.url + "/math-quiz") 
  }

  math_flash(){
    return this.url , this.http.get( this.url + "/string-flash")
  }

  mathcode(data:any):Observable<any>{
    let params = new HttpParams().set('function_name', data);

    return this.url , this.http.get( this.url + "/get-python-code", {params})
  }

  if_quiz(){
    return this.url , this.http.get( this.url + "/if-quiz")
  }

  if_flash(){
    return this.url , this.http.get( this.url + "/if-flash")
  }

  loop_quiz(){
    return this.url , this.http.get( this.url + "/loop-quiz")
  }

  loop_flash(){
    return this.url , this.http.get( this.url + "/loop-flash")
  }

  list_quiz(){
    return this.url , this.http.get( this.url + "/list-quiz")
  }

  list_flash(){
    return this.url , this.http.get( this.url + "/list-flash")
  }



}
