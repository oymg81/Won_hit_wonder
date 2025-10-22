//
//  ViewController.swift
//  Trivia
//
//  Created by Oscar Mochizaki on 10/8/25.
//

import UIKit

struct Question {
    let text: String
    let answers: [String]
    let correctAnswer: String
}

class ViewController: UIViewController {

    @IBOutlet weak var questionLabel: UILabel!
    @IBOutlet weak var progressLabel: UILabel!
    @IBOutlet weak var answerButton1: UIButton!
    @IBOutlet weak var answerButton2: UIButton!
    @IBOutlet weak var answerButton3: UIButton!
    @IBOutlet weak var answerButton4: UIButton!

    var questions: [Question] = [
        Question(text: "What is 2 + 2?",
                 answers: ["3", "4", "5", "6"],
                 correctAnswer: "4"),
        Question(text: "What is the capital of France?",
                 answers: ["Rome", "Madrid", "Paris", "Berlin"],
                 correctAnswer: "Paris"),
        Question(text: "Which planet is known as the Red Planet?",
                 answers: ["Mars", "Venus", "Earth", "Jupiter"],
                 correctAnswer: "Mars")
    ]

    var currentQuestionIndex = 0
    var score = 0   // 👈 Nuevo: contador de respuestas correctas

    override func viewDidLoad() {
        super.viewDidLoad()
        updateUI()
    }

    func updateUI() {
        let currentQuestion = questions[currentQuestionIndex]
        questionLabel.text = currentQuestion.text
        progressLabel.text = "Question \(currentQuestionIndex + 1)/\(questions.count)"

        // Restaurar colores normales antes de mostrar nuevas respuestas
        let buttons = [answerButton1, answerButton2, answerButton3, answerButton4]
        for button in buttons {
            button?.backgroundColor = .clear
            button?.setTitleColor(.systemBlue, for: .normal)
        }

        // Mostrar nuevas respuestas
        let answers = currentQuestion.answers
        answerButton1.setTitle(answers[0], for: .normal)
        answerButton2.setTitle(answers[1], for: .normal)
        answerButton3.setTitle(answers[2], for: .normal)
        answerButton4.setTitle(answers[3], for: .normal)
    }

    @IBAction func answerTapped(_ sender: UIButton) {
        guard let selected = sender.currentTitle else { return }
        let correct = questions[currentQuestionIndex].correctAnswer

        if selected == correct {
            sender.backgroundColor = .systemGreen
            score += 1
        } else {
            sender.backgroundColor = .systemRed
        }

        // Desactivar botones mientras se muestra el color
        disableButtons()

        // Esperar 0.8 segundos y avanzar
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) {
            self.nextQuestion()
        }
    }

    func nextQuestion() {
        currentQuestionIndex += 1

        if currentQuestionIndex < questions.count {
            updateUI()
            enableButtons()
        } else {
            // Mostrar resultado final
            questionLabel.text = "Quiz Completed!"
            progressLabel.text = "Score: \(score)/\(questions.count)"

            // Ocultar los botones
            answerButton1.isHidden = true
            answerButton2.isHidden = true
            answerButton3.isHidden = true
            answerButton4.isHidden = true
        }
    }

    func disableButtons() {
        answerButton1.isEnabled = false
        answerButton2.isEnabled = false
        answerButton3.isEnabled = false
        answerButton4.isEnabled = false
    }

    func enableButtons() {
        answerButton1.isEnabled = true
        answerButton2.isEnabled = true
        answerButton3.isEnabled = true
        answerButton4.isEnabled = true
    }
}

