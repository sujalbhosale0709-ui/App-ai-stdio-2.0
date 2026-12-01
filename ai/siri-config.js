window.SiriConfig = {
  wakeWords: ["हे सिरी", "hey siri", "सिरी", "हे जेमिनी", "hey gemini"],
  sleepWords: ["बाय सिरी", "by siri", "bye siri", "बाय जेमिनी", "बंद हो", "ऑफ हो"],
  confirmWords: ["हो", "होय", "yes", "confirm", "कन्फर्म", "बरोबर", "कर", "नक्की"],
  cancelWords: ["नाही", "नको", "no", "cancel", "रद्द"],
  language: "mr-IN",
  voiceRate: 1.03,

  // वंशावळ तयार करताना विचारले जाणारे प्रश्न
  vanshavaliSteps: [
    { key: "nodes", question: "वंशावळीला टोके किती पाहिजेत?" },
    { key: "height", question: "Height म्हणजेच उंची किती पाहिजे?" },
    { key: "width", question: "Width म्हणजेच रुंदी किती पाहिजे?" },
    { key: "thickness", question: "रेषांची Thickness म्हणजेच जाडी किती पाहिजे?" },
    { key: "position", question: "Position कुठे पाहिजे? डावीकडे, मध्यभागी की उजवीकडे?" },
    { key: "colour", question: "Colour म्हणजेच रंग कोणता पाहिजे?" },
    { key: "extra", question: "इतर काही ऑपरेशन किंवा शीर्षक द्यायचे आहे का? नसेल तर नाही म्हणा." }
  ],

  // टेबल किंवा इतर स्ट्रक्चरसाठी प्रश्न
  tableSteps: [
    { key: "rows", question: "टेबलमध्ये किती ओळी (Rows) पाहिजेत?" },
    { key: "cols", question: "किती कॉलम्स (Columns) पाहिजेत?" },
    { key: "colour", question: "बॉर्डरचा रंग कोणता पाहिजे?" }
  ]
};
