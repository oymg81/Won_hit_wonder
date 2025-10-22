//
//  TriviaQuestionService.swift
//  Trivia
//
//  Created by Oscar Mochizaki on 10/22/25.
//

import Foundation

// MARK: - API Response
struct APIResponse: Codable {
    let results: [TriviaQuestion]
}

// MARK: - Service to Fetch Questions
class TriviaQuestionService {
    func fetchQuestions(completion: @escaping ([TriviaQuestion]) -> Void) {
        let urlString = "https://opentdb.com/api.php?amount=10&type=multiple"
        guard let url = URL(string: urlString) else { return }

        URLSession.shared.dataTask(with: url) { data, response, error in
            guard let data = data else {
                print("⚠️ No se recibieron datos del servidor.")
                return
            }

            do {
                let result = try JSONDecoder().decode(APIResponse.self, from: data)
                DispatchQueue.main.async {
                    completion(result.results)
                }
            } catch {
                print("❌ Error al decodificar: \(error)")
            }
        }.resume()
    }
}
