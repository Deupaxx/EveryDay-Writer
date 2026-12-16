export const workflowCards = [
  {
    "id": "outline",
    "title": "Outline an idea",
    "body": "Bring a question, a few observations or a rough draft. Ask your assistant to find the central claim and show what each section contributes.",
    "question": "How do I turn a note into an outline?",
    "example": [
      "01   Opening scene",
      "02   The question",
      "03   Evidence"
    ]
  },
  {
    "id": "audit",
    "title": "Review a draft",
    "body": "Ask for a writing audit. Get specific passages to revisit and questions to answer. The workflow asks the assistant to leave the wording to you unless you request a rewrite.",
    "question": "Can I get feedback without a rewrite?",
    "example": [
      "Paragraph 3",
      "Which detail supports this claim?"
    ]
  },
  {
    "id": "voice",
    "title": "Describe your voice",
    "body": "Use the blank voice worksheet to record rhythms, habits and phrases from your own work. Keep the profile yourself and share the relevant parts when you want feedback.",
    "question": "How do I describe my voice?",
    "example": [
      "Sentence rhythm",
      "Short, then long.",
      "Read it aloud."
    ]
  },
  {
    "id": "formats",
    "title": "Change formats",
    "body": "Choose among 15 workflows, including personal essays, technical newsletters, scripts and fiction scenes. Try asking what a reader would need to know before the opening scene.",
    "question": "Which writing formats can I work in?",
    "example": [
      "Personal essay",
      "Screenplay",
      "Newsletter"
    ]
  },
  {
    "id": "length",
    "title": "Check the length",
    "body": "Count words and characters in the text you supply. The tool includes spaces, line breaks and Markdown symbols in the character count.",
    "question": "What does the word count include?",
    "example": [
      "A quiet morning.",
      "3 words",
      "16 characters"
    ]
  },
  {
    "id": "illustration",
    "title": "Plan an illustration",
    "body": "Get guidance for choosing a visual metaphor or preparing a shot list. Use a separate image tool if you want to render it.",
    "question": "Can I plan artwork for an essay?",
    "example": [
      "Illustration notes",
      "A path beside a lake. A notebook at home."
    ]
  }
] as const

export type WorkflowCardId = typeof workflowCards[number]["id"]
