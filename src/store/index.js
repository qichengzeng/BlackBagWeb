import { createStore } from 'vuex'

export default createStore({
  state: {
	  tags: [],
	  projectInfo: '',
  },
  getters: {
	  
  },
  mutations: {
	  saveProjectInfo(state, item){
		  state.projectInfo = {...item}
	  },
	  addTags(state, item){
		  const obj = state.tags.find((to)=>{
			  return to.path === item.path
		  })
		  if(!obj){
			  state.tags.push(item)
		  }
	  },
	  delTags(state, item){
		  const index = state.tags.findIndex((to)=>{
			  return to.path === item.path
		  })
		  state.tags.splice(index, 1)
	  },
	  clearTags(state){
		  const len= state.tags.length - 1
		  for (var index=len; index>=0; index--){
			  if (state.tags[index].name != 'index'){
				  state.tags.splice(index, 1)
			  } 
			  
		  }
	  }
  },
  actions: {
  },
  modules: {
  }
})
