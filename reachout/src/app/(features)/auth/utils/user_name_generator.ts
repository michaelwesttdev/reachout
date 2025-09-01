export const generateUsername = () => {
    const adjectives = ["Brave", "Kind", "Strong", "Wise", "Calm", "Bright", "Hope", "Peace", "Joy", "Free"]
    const nouns = ["Soul", "Heart", "Mind", "Spirit", "Light", "Star", "Wave", "Bird", "Tree", "Moon"]
    const numbers = Math.floor(Math.random() * 999) + 1
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)]
    const noun = nouns[Math.floor(Math.random() * nouns.length)]
    return `${adj}${noun}${numbers}`
  }