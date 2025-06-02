const tools = {
  getUserLocation: async (userId) => {
    return 'Utrecht, Netherlands';
  },

  findNearestVet: async (location) => {
    // Dummy result for now
    return `VetCare Clinic - 10km from ${location}`;
  },

  getHorseProfile: async (userId) => {
    return {
      name: 'Bella',
      age: 7,
      breed: 'Friesian',
      healthIssues: ['laminitis'],
    };
  },
};

export { tools };
