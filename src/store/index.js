import api from '@/api'
import { createStore } from 'vuex'

export default createStore({
  state: {
	  tags: [],
	  projectInfo: '',
	  interfaces: [],
  },
  getters: {
	  inner_interfaces(state){
		  return state.interfaces.filter((item)=>{
			  return item.type === 1
		  })
	  },
	  out_interfaces(state){
		  return state.interfaces.filter((item) =>{
			  return item.type === 2
		  })
	  }
	  
  },
  mutations: {
	  saveInterface(state, value){
		  state.interfaces = value
	  },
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
	  async getAllInterfaces(content){
		  const response = await api.getInterfaces({project: content.state.projectInfo.id})
		  if (response.status === 200){
			  content.commit('saveInterface', response.data)
		  }
	  }
  },
  modules: {
  }
})
