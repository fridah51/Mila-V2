import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import confetti from 'canvas-confetti';
import { ApiS } from '../../services/api';
import { Nav } from '../nav/nav';
import { Footer } from '../footer/footer';

@Component({
  selector: 'app-quiz',
  imports: [RouterLink,CommonModule,Nav, Footer],
  templateUrl: './quiz.html',
  styleUrl: './quiz.css',
})
export class Quiz {

  currentIndex = 0;
  selectedAnswer: string | null = null;
  showConfetti = false;
  isCorrect = false;
  quizComplete = false;
  questions:any = []
  topic:any;
  private route = inject(ActivatedRoute)

  constructor(private api:ApiS){
    this.topic = this.route.snapshot.paramMap.get('topic');

  }


  ngOnInit(): void {
    
    if (this.topic == 'hello-world'){
      this.strQuiz();
    }

    if (this.topic == 'lists'){
      this.listQuiz();
    }

    if (this.topic == 'loops'){
      this.loopQuiz();
    }

    if (this.topic == 'math'){
      this.mathQuiz();
    }

    if (this.topic == 'if-else'){
      this.ifQuiz();
    }
    
  }


  // GET QUIZZES FROM API
  strQuiz(){
    this.api.str_quiz().subscribe((data:any) => {
      this.questions = data;
    })
  }


  mathQuiz(){
    this.api.math_quiz().subscribe((data:any) => {
      this.questions = data;
    });
  }


  ifQuiz(){
    this.api.if_quiz().subscribe((data:any) => {
      this.questions = data;
    });
  }


  loopQuiz(){
    this.api.loop_quiz().subscribe((data:any) => {
      this.questions = data;
    });
  }


  listQuiz(){
    this.api.list_quiz().subscribe((data:any) => {
      this.questions = data;
    });
  }


// QUIZ NEXT/PREV OPERATIONS
  getLetter(index: number): string {
    return String.fromCharCode(97 + index); // 97 is 'a'
  }


  nextQuestion() {
    this.selectedAnswer = null;
    this.currentIndex++;

    if (this.currentIndex >= this.questions.length) {
      this.quizComplete = true;
      confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 }
        });
    }
  }


  checkAnswer(selected: string) {
    this.selectedAnswer = selected;
    const correct = this.questions[this.currentIndex].answer === selected;
    this.isCorrect = correct;

    if (correct) {
      this.showConfetti = true;

      setTimeout(() => {
        this.showConfetti = false;
        this.nextQuestion();
      }, 2000); // 2 sec celebration
    }
    // else if its not correct
    setTimeout(() => {
        this.selectedAnswer = null;
      }, 2000);
    

  }


  
}
