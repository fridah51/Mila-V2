import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, inject, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import axios from 'axios';
import * as monaco from 'monaco-editor';
import { ApiS } from '../../services/api';
import { Nav } from '../nav/nav';
import { Footer } from '../footer/footer';


// -----------------------------------------------------------------------------------------------------
interface Topic {
  id: string;
  title: string;
  intro: string;
  starterCode: string;
  prompts: any;
  explanationPrompt: (code: string) => string;
}


const TOPICS: Record<string, Topic> = {
  'hello-world': {
    id: 'hello-world',
    title: 'Hello World - Strings',
    intro: 'Let\'s learn how to display words and sentences using Python!',
    starterCode: `print("Hello, World!")`,
    prompts: [
      "Explain what print does in Python in very simple words.",
      "Show how to print your own name using Python.",
      "Why do we put text inside quotes when printing?",
      "How can I print two sentences on different lines?",
      "What happens if I remove the quotes in print?"
    ],
    explanationPrompt: (code: string) => `Explain this Python string code:\n${code}`
  },
  'if-else': {
    id: 'if-else',
    title: 'If/Else - Conditionals',
    intro: 'Learn to make decisions using if/else in Python!',
    starterCode: `age = 10\nif age > 5:\n    print("You are older than 5")\nelse:\n    print("You are 5 or younger")`,
    prompts: [
      "What does if mean in Python?",
      "Show me a program that checks if a number is bigger than 10.",
      "How do we use else when the condition is false?",
      "Can we have more than one if?",
      "What happens if I forget the colon in if?"
    ],
    explanationPrompt: (code: string) => `Explain how this conditional code works:\n${code}`
  },
  'math': {
    id: 'math',
    title: 'Math - Add, Subtract, Multiply, Divide',
    intro: 'Try using Python to do simple math!',
    starterCode: `print(3 + 2)\nprint(7 - 4)\nprint(5 * 2)\nprint(10 / 2)`,
    prompts: [
      "How can Python add two numbers?",
      "Show me subtraction with Python.",
      "Can Python multiply and divide numbers?",
      "What happens if I divide by 0?",
      "How do I use brackets in math in Python?"
    ],
    explanationPrompt: (code: string) => `What are the results and what do they mean?\n${code}`
  },
  'story': {
    id: 'story',
    title: 'Story Telling',
    intro: 'Write fun stories using print statements in Python.',
    starterCode: `print("Once upon a time, a coder found a magic laptop.")`,
    prompts: [
    "Can you make up a short story about a brave cat and a lost treasure?",
    "Tell me a bedtime story with a dragon who learns how to sing.",
    "Make a funny story about a robot who wants to eat ice cream.",
    "Write a story where a kid finds a secret door in their school.",
    "Can you tell a story about animals who build a rocket to the moon?"
  ],
    explanationPrompt: (code: string) => `What does this storytelling code print?\n${code}`
  },
  'lists': {
    id: 'lists',
    title: 'List Operations',
    intro: 'Use lists to store and manipulate data in Python.',
    starterCode: `fruits = ["apple", "banana", "cherry"]\nprint(fruits[0])\nfruits.append("orange")\nprint(fruits)`,
    prompts: [
      "What is a list in Python?",
      "Show me how to make a list of animals.",
      "How do I get the first item from a list?",
      "Can I change an item in a list?",
      "How do I find how many things are in a list?"
    ],
    explanationPrompt: (code: string) => `Explain what the list operations are doing:\n${code}`
  },
  'guess': {
    id: 'guess',
    title: 'Guessing Game',
    intro: 'Create a simple number guessing game in Python!',
    starterCode: `secret = 7\nguess = int(input("Guess a number: "))\nif guess == secret:\n    print("Correct!")\nelse:\n    print("Try again!")`,
    prompts: [
      "How do we ask the player for input?",
      "How do we compare the guess with the secret number?",
      "Show how to tell the player if they are right or wrong.",
      "What happens if I type letters instead of numbers?",
      "Can the game give hints if the guess is too high or too low?"
    ],
    explanationPrompt: (code: string) => `Describe how this guessing game logic works:\n${code}`
  },
  'loops': {
    id: 'loops',
    title: 'Loops - Repeating with For',
    intro: 'Learn how to repeat actions using loops. This prints stars in a pattern!',
    starterCode: `for i in range(5):\n    print("*" * (i + 1))`,
    prompts: [
      "What is a loop in Python?",
      "Show how to print Hello 5 times using a loop.",
      "How do we loop through items in a list?",
      "What happens if the loop never ends?",
      "How do we use range in a loop?"
    ],
    explanationPrompt: (code: string) => `Explain what this loop does and how it prints a triangle pattern:\n${code}`
  },
  'turtle': {
    id: 'turtle',
    title: 'Turtle Graphics',
    intro: 'Draw shapes using the turtle module in Python.',
    starterCode: `import turtle\nt = turtle.Turtle()\nt.forward(100)\nt.left(90)\nt.forward(100)`,
    prompts: [
      "What is turtle in Python?",
      "How can I make the turtle draw a line?",
      "Show me how to draw a square with turtle.",
      "How do I change the turtle's color?",
      "Can turtle make circles?"
    ],
    explanationPrompt: (code: string) => `Explain what this turtle graphics code does:\n${code}`
  }
};

// ----------------------------------------------------------------------------------------------------------


@Component({
  selector: 'app-code',
  imports: [RouterLink,ReactiveFormsModule,FormsModule,Nav, Footer],
  templateUrl: './code.html',
  styleUrl: './code.css',
})
export class Code implements OnInit, AfterViewInit{

  @ViewChild('editorContainer', { static: true }) editorContainer!: ElementRef;
  @ViewChild('iframe', { static: true }) iframe!: ElementRef<HTMLIFrameElement>;
  pyodide: any; // Pyodide instance

  editor!: monaco.editor.IStandaloneCodeEditor;
  output: string = ''; 
  ai_output : string = '';
  topic: any;
  t_name:any;
  selected_prompt:any = '';
  prompts = '';


  private route = inject(ActivatedRoute)
  private platformId = inject(PLATFORM_ID)
  private cdr = inject(ChangeDetectorRef)
  private api = inject(ApiS)



   ngOnInit(): void {
    this.t_name = this.route.snapshot.paramMap.get('topic');

    const topicId = this.route.snapshot.paramMap.get('topic') || 'hello-world';
    // the whole topic object
    this.topic = TOPICS[topicId] || TOPICS['hello-world'];

  }


  // run Ai with on change select of prompts 
  async loadPrompts(){
    this.ai_output = "";
    if (this.selected_prompt){
      const prompt = this.selected_prompt

      try {
        const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', 
        {
          model: 'openai/gpt-oss-20b:free',
          messages: [    
            // { role: "system", content: "You are a tutor for kids. Only reply with: \n1 short sentence explanation + program output. Do not write 'analysis', 'thought process', 'instructions', or anything extra." },
            { role: 'user', content: `Answer this in python context to a 7 year old in about 5 sentences:\n${prompt}` }
          ],

        }, 
        {
          headers: { 
            'Authorization': `Bearer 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` ,
            "Content-Type": "application/json"
          }
        });

        const raw = response.data.choices[0].message.content;

        // Split by numbered points like "1. Something"
        const parts = raw.split(/\d+\.\s+/).filter(Boolean);
        this.ai_output = parts.map((p: string) => p.trim());
      } catch (error) {
        this.ai_output = 'Error running code!';
        console.error(error);
      }
    }
  }


  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {

      (window as any).MonacoEnvironment = {
        getWorker() {
      return new Worker(
        '/assets/monaco-editor/vs/editor/editor.worker.js',
        { type: 'module' }
      );
    }
    };
      this.loadMonacoEditor();
    }

  }


  async loadMonacoEditor() {
    // Dynamically import monaco-editor
    const monaco = await import('monaco-editor');
    this.editor = monaco.editor.create(this.editorContainer.nativeElement, {
      // value: `print("Hello, Python World!")` ,
      value: this.topic.starterCode,
      language: 'python',
      automaticLayout: true,  // Ensure the editor resizes with the container
      readOnly: false, 
      fontSize: 18, 
      fontFamily: "Courier New, monospace",
      padding: { top: 10, bottom: 10 }, 
      theme: 'vs-dark',
    });

    this.pyodide = await (window as any).loadPyodide();

    // Redirect Python's print output to a custom function
    this.pyodide.globals.set('print', (...args: any[]) => {
      const output = args.map(arg => arg.toString()).join(' ');
      this.output += output + '\n'; // Append the output to the result variable
      
    });

  }


  // math functions called only on math topic
  async fetchPythonCode(event: Event): Promise<void> {
    const target = event.target as HTMLSelectElement;
    const functionName = target?.value; // Ensure target is not null
    if (!functionName) return; // Exit if no valid function selected

    this.api.mathcode(functionName)
      .subscribe(response => {
        
        this.editor.setValue(response.code); // Update the editor with received code
      }, error => {
        console.error('Error fetching Python code:', error);
      });
  }



  async runPythonCode(): Promise<void> {
    const pythonCode = this.editor.getValue();
    // Clear previous output
    // this.output = ''; 

    try {
      // Run the Python code using Pyodide
      const result = await this.pyodide.runPythonAsync(pythonCode);

      if (result !== undefined && result !== null) {
        this.output = String(result);
      }

      if (!this.output.trim()) {
        this.output = 'Code executed successfully!'; // Default message if no output
      }

      this.cdr.detectChanges();
    } catch (error:any) {
      this.output = `Error: ${error.message}`;
    }
    this.cdr.detectChanges();
  }



  async runPythonAi() {
    const code = this.editor.getValue();

    try {
      const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', 
      {
        model: 'openai/gpt-oss-20b',
        messages: [    
          // { role: "system", content: "You are a tutor for kids. Only reply with: \n1 short sentence explanation + program output. Do not write 'analysis', 'thought process', 'instructions', or anything extra." },
          { role: 'user', content: `Explain this code to a 7 year old in about 3 sentences:\n${code}` }
        ],

      }, 
      {
        headers: { 
          'Authorization': `Bearer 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` ,
          "Content-Type": "application/json"
         }
      });

      const raw = response.data.choices[0].message.content;

      // Split by numbered points like "1. Something"
      const parts = raw.split(/\d+\.\s+/).filter(Boolean);
      this.ai_output = parts.map((p: string) => p.trim());
      this.cdr.detectChanges();
    } catch (error) {
      this.ai_output = 'Error running code!';
      console.error(error);
      this.cdr.detectChanges();
    }
  }




}
