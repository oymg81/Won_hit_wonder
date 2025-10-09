# Project 3 - *Trivia*

Submitted by: **Oscar Mochizaki**

**Trivia** is an app that presents a simple multiple-choice quiz game.  
Users can read a question, choose one of four possible answers, and immediately see if they are correct before moving to the next question.  
The app keeps track of the user’s progress and cycles through multiple questions.

Time spent: 18 hours spent in total

---

## Required Features

The following **required** functionality is completed:

- [x] User can view the current question and 4 different answers  
- [x] User can view the next question after tapping an answer  
- [x] User can answer at least 3 different questions  

---

The following **optional** features are implemented:

- [x] User can use the vertical orientation of the app on any device  
- [x] User can track the question they are on and how many questions are left  
- [x] User can see how many questions they got correct after answering all questions  
- [x] User should be able to restart the game after they've finished answering all questions  

---

The following **additional** features are implemented:

- [x] Smooth background color animation for correct/incorrect answers  
- [x] Buttons reset automatically for each new question  
- [x] Simple and intuitive design optimized for iPhone 17 Pro  

---

## Video Walkthrough

Here is a reminder on how to embed Loom videos on GitHub.  
Feel free to remove this reminder once you upload your video walkthrough.  


VIDEO: 
https://github.com/user-attachments/assets/22eebb41-1956-42a3-8336-642138d16b86


---

## Notes

One challenge was properly connecting the UI elements in Interface Builder to the Swift code (`@IBOutlet` and `@IBAction`).  
Another challenge was handling button color changes and automatically updating to the next question after a short delay.  
Through debugging and testing, I learned how to better manage `DispatchQueue` timing and storyboard connections.

---

## License

    Copyright 2025 Oscar Mochizaki

    Licensed under the Apache License, Version 2.0 (the "License");
    you may not use this file except in compliance with the License.
    You may obtain a copy of the License at

        http://www.apache.org/licenses/LICENSE-2.0

    Unless required by applicable law or agreed to in writing, software
    distributed under the License is distributed on an "AS IS" BASIS,
    WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
    See the License for the specific language governing permissions and
    limitations under the License.
