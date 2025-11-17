import { initializeApp } from "firebase-admin/app";
import * as firebaseFunctions from "@genkit-ai/firebase/functions";
import * as flow from "@genkit-ai/flow";
import * as googleGenai from "@genkit-ai/google-genai";
import { z } from "zod";

// Initialisation de Firebase Admin
initializeApp();

// Schéma d'entrée des détails d'une voiture
const CarDetails = z.object({
  brand: z.string().describe("Marque du véhicule, ex: Toyota, BMW."),
  model: z.string().describe("Modèle du véhicule, ex: Corolla, X5."),
  year: z.number().describe("Année de fabrication, ex: 2020."),
  mileage: z.number().describe("Kilométrage actuel en km."),
  price: z.number().describe("Prix de vente demandé en €."),
});

// Définition du flow
export const generateCarDescription = flow.defineFlow(
  {
    name: "generateCarDescription",
    inputSchema: CarDetails,
    outputSchema: z.object({
      description: z.string().describe("Description marketing attractive en français."),
    }),
  },
  async (input) => {
    // Construction du prompt
    const prompt = `Générez une description marketing haut de gamme pour cette voiture. Utilisez un ton enthousiaste et 
professionnel en français.
Marque : ${input.brand}
Modèle : ${input.model}
Année : ${input.year}
Kilométrage : ${input.mileage} km
Prix : ${input.price} €`;

    // Appel à l'API GenAI via flow.generate
    const response = await flow.generate({
      model: googleGenai.gemini("1.5-flash"), // Ajuste selon ta version/nom du modèle
      prompt,
      config: {
        maxOutputTokens: 2048,
        temperature: 0.8,
      },
      output: {
        schema: z.object({ description: z.string() }),
      },
    });

    return { description: response.text }; // Propriété, pas méthode
  }
);

// Options pour la fonction cloud
const flowOptions = {
  region: "europe-west1",
  timeoutSeconds: 120,
};

// Export de la fonction cloud pour Firebase Functions
export const genkitFlow = firebaseFunctions.onFlow(
  {
    flow: "generateCarDescription",
    ...flowOptions,
  },
  generateCarDescription
);

