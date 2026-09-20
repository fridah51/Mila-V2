import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiS } from '../../services/api';
import { Nav } from '../nav/nav';
import { Footer } from '../footer/footer';

@Component({
  selector: 'app-flash-cards',
  imports: [RouterLink, Nav, Footer],
  templateUrl: './flash-cards.html',
  styleUrl: './flash-cards.css',
})
export class FlashCards {

  currentIndex = 0;
  flashes:any = []
  complete:boolean = false
  topic:any;
  private route = inject(ActivatedRoute)

  constructor(private api:ApiS){
    this.topic = this.route.snapshot.paramMap.get('topic');

  }


  ngOnInit(): void {
    if (this.topic == 'hello-world'){
      this.stringData();
    }

    else if (this.topic == 'lists'){
      this.listflash();
    }

    else if (this.topic == 'loops'){
      this.loopflash();
    }

    else if (this.topic == 'math'){
      this.mathflash();
    }

    else if (this.topic == 'if-else'){
      this.ifflash();
    }

  }


  // GET FLASHES FROM API
  stringData(){
    this.api.str_flash().subscribe((data:any) => {
      this.flashes = data
      // console.log('string data:', this.flashes)
    });
  }


  strflash(){
    this.api.str_flash().subscribe((data:any) => {
      this.flashes = data;
    })
  }


  mathflash(){
    this.api.math_flash().subscribe((data:any) => {
      this.flashes = data;
    });
  }


  ifflash(){
    this.api.if_flash().subscribe((data:any) => {
      this.flashes = data;
    });
  }


  loopflash(){
    this.api.loop_flash().subscribe((data:any) => {
      this.flashes = data;
    });
  }


  listflash(){
    this.api.list_flash().subscribe((data:any) => {
      this.flashes = data;
    });
  }



  // FLASH CARDS NEXT/PREV OPERATIONS
  get currentCard() {
    return this.flashes[this.currentIndex];
  }


  prevFlash(){
    if (this.currentIndex > 0) {
      this.currentIndex--;
    } else {
      // optional: wrap to last
      this.currentIndex = this.flashes.length - 1;
    }
  }


  nextFlash(){
    if (this.currentIndex < this.flashes.length - 1) {
      this.currentIndex++;
    } else {
      // optional: wrap around or show 'end'
      this.currentIndex = 0; // wrap back to first
    }
  }


  
}
