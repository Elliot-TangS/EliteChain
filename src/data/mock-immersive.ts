import type { ImmersiveContent } from "@/types/immersive-content";

export const mockImmersiveContent: ImmersiveContent = {
  title: "Introduction to Economic Systems",
  sections: [
    {
      id: "s1",
      title: "What Is an Economic System?",
      learning_objectives: [
        "Define what an economic system is and why it matters",
        "Understand the three fundamental economic questions every society must answer",
        "Identify the main types of economic systems",
      ],
      blocks: [
        {
          type: "paragraph",
          text: "Imagine you're coaching a soccer team. You have 11 players, limited practice time, and one ball. How do you decide who plays where? Who gets extra training? That's essentially what every country in the world faces — but instead of players, they're managing **land**, **labor**, and **capital**.",
        },
        {
          type: "key_concept",
          term: "Economic System",
          definition:
            "The method a society uses to produce and distribute goods and services. Think of it as the 'playbook' for how a country manages its resources.",
        },
        {
          type: "analogy",
          text: "Just like a soccer academy decides how to allocate its best coaches, field time, and equipment to train players, a society must decide how to allocate its land, labor, and capital to meet everyone's needs.",
          interest_tag: "soccer",
        },
        {
          type: "interactive",
          game: {
            type: "quick_poll",
            question: "Before we dive in — who do you think should decide how a country's resources are used?",
            options: ["The government", "The people/market", "Traditional customs", "A mix of everything"],
            community_results: [
              { option: "The government", percentage: 15 },
              { option: "The people/market", percentage: 28 },
              { option: "Traditional customs", percentage: 5 },
              { option: "A mix of everything", percentage: 52 },
            ],
          },
        },
        {
          type: "paragraph",
          text: "Every economic system must answer **three fundamental questions**: What goods and services should be produced? How should they be produced? And for whom should they be produced? The way a nation answers these questions defines its economic system.",
        },
        {
          type: "paragraph",
          text: "These aren't just abstract questions. They determine your daily life — from the price of your morning coffee to whether you can choose your own career. Different countries have answered these questions in radically different ways throughout history.",
        },
        {
          type: "image_placeholder",
          description:
            "Infographic showing the three fundamental economic questions (What? How? For whom?) with icons representing goods, factories, and people",
        },
        {
          type: "interactive",
          game: {
            type: "tap_to_reveal",
            prompt: "Tap each card to discover the four main types of economic systems",
            cards: [
              {
                front: "Traditional Economy",
                back: "Based on customs, traditions, and beliefs passed down through generations",
                emoji: "🏛️",
              },
              {
                front: "Command Economy",
                back: "Government makes all economic decisions and controls production",
                emoji: "🏭",
              },
              {
                front: "Market Economy",
                back: "Supply and demand determine what is produced; individuals make choices",
                emoji: "📈",
              },
              {
                front: "Mixed Economy",
                back: "Combines elements of market and command economies — most modern nations use this",
                emoji: "🔀",
              },
            ],
          },
        },
        {
          type: "paragraph",
          text: "Most real-world economies are **mixed economies**. Even the United States, often seen as the champion of free markets, has government programs like Social Security and Medicare. And China, traditionally a command economy, has embraced significant market reforms since the 1980s.",
        },
        {
          type: "callout",
          style: "fun_fact",
          text: "North Korea is one of the last remaining pure **command economies** in the world. The government decides everything — from what crops farmers grow to what jobs citizens can have.",
        },
        {
          type: "interactive",
          game: {
            type: "fill_in_blank",
            sentence:
              "In a ___ economy, the government decides what to produce, how to produce it, and who gets the finished products.",
            blanks: [
              {
                position: 0,
                answer: "command",
                distractors: ["traditional", "market", "mixed"],
              },
            ],
          },
        },
        {
          type: "paragraph",
          text: "Here's an interesting way to think about it: economic systems exist on a **spectrum**. On one end, you have total government control (command). On the other, complete individual freedom (market). Everyone else falls somewhere in between.",
        },
        {
          type: "interactive",
          game: {
            type: "slider_guess",
            question: "What percentage of the world's countries use some form of mixed economy?",
            unit: "%",
            min: 0,
            max: 100,
            correct: 85,
            tolerance: 10,
            fun_fact:
              "About 85% of countries operate mixed economies. Pure command or pure market economies are extremely rare in the modern world. Even Cuba has been slowly introducing market reforms!",
          },
        },
      ],
      mini_games: [],
      end_quiz: {
        title: "Chapter Check ✓",
        questions: [
          {
            type: "multiple_choice",
            question: "What is an economic system?",
            options: [
              "A way to count money",
              "The method a society uses to produce and distribute goods and services",
              "A type of government",
              "A banking regulation",
            ],
            correct: 1,
            explanation:
              "An economic system is the method used by a society to produce and distribute goods and services — it's the 'playbook' for managing resources.",
            difficulty: "easy",
            time_limit: 20,
            points: 100,
          },
          {
            type: "multiple_choice",
            question: "In which type of economy does the government make all major economic decisions?",
            options: ["Traditional economy", "Command economy", "Market economy", "Mixed economy"],
            correct: 1,
            explanation:
              "In a command economy, the government controls all aspects of production. Think of it like a military — orders come from the top.",
            difficulty: "easy",
            time_limit: 15,
            points: 100,
          },
          {
            type: "multiple_choice",
            question: "What are the three fundamental economic questions every society must answer?",
            options: [
              "Who, when, and where?",
              "What, how, and for whom?",
              "Why, how much, and when?",
              "Supply, demand, and price?",
            ],
            correct: 1,
            explanation:
              "Every economic system must answer: What should be produced? How should it be produced? For whom should it be produced?",
            difficulty: "medium",
            time_limit: 20,
            points: 100,
          },
          {
            type: "true_false",
            question: "The United States is a pure market economy with no government intervention.",
            correct: false,
            explanation:
              "False! The US is a mixed economy. Programs like Social Security, Medicare, and public education are all forms of government involvement in the economy.",
            points: 100,
          },
          {
            type: "multiple_choice",
            question: "Which type of economic system do most modern nations use?",
            options: ["Traditional economy", "Command economy", "Market economy", "Mixed economy"],
            correct: 3,
            explanation:
              "About 85% of countries use mixed economies, combining elements of both market freedom and government regulation.",
            difficulty: "easy",
            time_limit: 15,
            points: 100,
          },
        ],
      },
    },
    {
      id: "s2",
      title: "Comparing Economic Systems",
      learning_objectives: [
        "Compare the advantages and disadvantages of each economic system",
        "Identify real-world examples of each system type",
        "Understand why most nations choose mixed economies",
      ],
      blocks: [
        {
          type: "paragraph",
          text: "Now that you know the four types, let's put them head-to-head. Each system has trade-offs — what works great for innovation might fail at equality, and vice versa.",
        },
        {
          type: "key_concept",
          term: "Opportunity Cost",
          definition:
            "The value of the next best alternative you give up when making a decision. Choosing one economic system means missing out on the benefits of another.",
        },
        {
          type: "analogy",
          text: "Think of it like picking your formation in a soccer game. Going with 4-3-3 gives you attack power but weakens your midfield. Going 5-4-1 is super defensive but you might never score. There's no perfect formation — just trade-offs.",
          interest_tag: "soccer",
        },
        {
          type: "interactive",
          game: {
            type: "spot_the_error",
            prompt: "Which of these statements about economic systems is WRONG? Tap the incorrect ones.",
            statements: [
              {
                text: "Traditional economies rely on government agencies to make production decisions.",
                is_correct: false,
                explanation:
                  "Wrong! Traditional economies rely on customs and traditions — not government. They're based on practices passed down through generations.",
              },
              {
                text: "Market economies use supply and demand to set prices.",
                is_correct: true,
                explanation:
                  "Correct! In a market economy, prices are determined by what buyers want (demand) and what sellers offer (supply).",
              },
              {
                text: "Most modern countries use a mixed economic system.",
                is_correct: true,
                explanation:
                  "Correct! About 85% of countries blend market and command elements into a mixed system.",
              },
              {
                text: "In a command economy, individuals decide what businesses to start.",
                is_correct: false,
                explanation:
                  "Wrong! In a command economy, the government controls business decisions, not individuals. Private entrepreneurship is typically restricted.",
              },
            ],
          },
        },
        {
          type: "paragraph",
          text: "**Traditional economies** are the oldest system. Imagine a farming village where your family has grown rice for 500 years. You grow rice because your parents did, and their parents before them. There's stability, sure, but also limited growth and innovation.",
        },
        {
          type: "paragraph",
          text: "**Command economies** promise equality — everyone gets a share. But history shows they often lead to inefficiency and shortages. When the government decides how many shoes to make, they might produce a million left shoes and forget about the right ones.",
        },
        {
          type: "callout",
          style: "tip",
          text: "A quick way to remember: **Traditional** = grandma's recipe, **Command** = the coach's strict playbook, **Market** = pick-up games where players decide, **Mixed** = organized league with refs.",
        },
        {
          type: "paragraph",
          text: "**Market economies** are innovation engines. Competition pushes businesses to create better products at lower prices. But without any regulation, the gap between rich and poor can grow dangerously wide.",
        },
        {
          type: "interactive",
          game: {
            type: "slider_guess",
            question: "In the US (a mixed economy), what percentage of GDP comes from the service sector?",
            unit: "%",
            min: 20,
            max: 95,
            correct: 77,
            tolerance: 8,
            fun_fact:
              "The US service sector (healthcare, tech, finance, education) accounts for about 77% of GDP. Manufacturing, once the backbone of the economy, now contributes less than 12%!",
          },
        },
        {
          type: "callout",
          style: "warning",
          text: "Don't fall into the trap of thinking one system is 'best.' Each has strengths in different contexts. A developing nation might benefit from more government direction, while an innovation-driven economy needs market freedom.",
        },
      ],
      mini_games: [],
      end_quiz: {
        title: "Chapter Check ✓",
        questions: [
          {
            type: "multiple_choice",
            question: "What is 'opportunity cost'?",
            options: [
              "The price of a product",
              "The value of the next best alternative given up",
              "The cost of starting a business",
              "A tax on economic activity",
            ],
            correct: 1,
            explanation:
              "Opportunity cost is what you give up when you choose one option over another. Every choice has a hidden cost!",
            difficulty: "medium",
            time_limit: 20,
            points: 100,
          },
          {
            type: "multiple_choice",
            question: "Which economic system is most associated with innovation and competition?",
            options: ["Traditional", "Command", "Market", "Mixed"],
            correct: 2,
            explanation:
              "Market economies drive innovation through competition — businesses must create better products to survive.",
            difficulty: "easy",
            time_limit: 15,
            points: 100,
          },
          {
            type: "true_false",
            question: "Traditional economies are primarily based on government central planning.",
            correct: false,
            explanation:
              "False! Traditional economies are based on customs, traditions, and practices passed down through generations — not government planning.",
            points: 100,
          },
          {
            type: "multiple_choice",
            question: "What is a major disadvantage of a command economy?",
            options: [
              "Too much innovation",
              "Inefficiency and shortages",
              "Too much individual freedom",
              "Lack of government control",
            ],
            correct: 1,
            explanation:
              "Command economies often suffer from inefficiency because central planners can't accurately predict what millions of people need.",
            difficulty: "medium",
            time_limit: 20,
            points: 100,
          },
        ],
      },
    },
  ],
};
