import { create } from 'zustand';

const useAuthStore = create((set)=>({ // create() it is a global store 
    // Initial state of the store  
    user : null,
    token: localStorage.getItem('token') || null, //  null means not authenticated
    isAuthenticated: !!localStorage.getItem('token'),
    loading : false,

    // Login and Logout action after successfull login or signup

    login :(userData , token)=>{
        localStorage.setItem('token', token);
        //Update store state
         set({
           user: userData,
           token: token,
           isAuthenticated: true,
        });
    },

    logout: () => {
    // Remove token from localStorage
    localStorage.removeItem('token');

    // Reset store to logged out state
    set({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  },

    setUser: (userData) => {
    set({ user: userData });
  },

    setLoading : (value)=>{
    set({loading : value})
  },

}));

export default useAuthStore;