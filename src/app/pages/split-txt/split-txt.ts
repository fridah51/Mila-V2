import { CommonModule } from '@angular/common';
import { Component, ElementRef, Input, ViewChild } from '@angular/core';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

@Component({
  selector: 'app-split-txt',
  imports: [CommonModule],
  templateUrl: './split-txt.html',
  styleUrl: './split-txt.css',
})
export class SplitTxt {

  @Input() text: string = '';
  @Input() className: string = '';
  @Input() delay: number = 100;
  @Input() duration: number = 0.6;
  @Input() ease: string = 'power3.out';
  @Input() splitType: 'chars' | 'words' = 'chars';  // simplified
  @Input() from: gsap.TweenVars = { opacity: 0, y: 40 };
  @Input() to: gsap.TweenVars = { opacity: 1, y: 0 };
  @Input() threshold: number = 0.1;
  @Input() rootMargin: string = '-100px';
  @Input() tag: string = 'p';
  @Input() textAlign: string = 'center';

  @ViewChild('splitTextEl', { static: false })  splitTextEl!: ElementRef<HTMLHeadingElement>;  

  private triggers: ScrollTrigger[] = [];


  /** Split text manually into spans */
  get splitText(): string[] {
    if (this.splitType === 'words') {
      return this.text.split(' ');
    }
    return this.text.split('');
  }


  async ngAfterViewInit(){
    if (typeof window === 'undefined') return; // SSR guard

    gsap.registerPlugin(ScrollTrigger);
    gsap.config({ force3D: true });
    
    const el = this.splitTextEl.nativeElement;
    const startPct = (1 - this.threshold) * 100;
    const marginMatch = /^(-?\d+(?:\.\d+)?)(px|em|rem|%)?$/.exec(this.rootMargin);
    const marginValue = marginMatch ? parseFloat(marginMatch[1]) : 0;
    const marginUnit = marginMatch ? marginMatch[2] || 'px' : 'px';
    const sign =
      marginValue === 0 ? '' : marginValue < 0
        ? `-=${Math.abs(marginValue)}${marginUnit}`
        : `+=${marginValue}${marginUnit}`;
    const start = `top ${startPct}%${sign}`;

    const spans = Array.from(el.querySelectorAll('.split-part'));

    gsap.fromTo(
      spans,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: this.duration,
        ease: this.ease,
        stagger: this.delay / 1000,
        scrollTrigger: {
          trigger: el,
          start: "top 80% -=150px",
          once: true,
          anticipatePin: 0.4
        },
        
      }
    );
  }

  ngOnDestroy(): void {
    this.triggers.forEach(t => t.kill());
    this.triggers = [];
  }


  
}
