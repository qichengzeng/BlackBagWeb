import api from '@/api'
import { createStore } from 'vuex'

export default createStore({
  state: {
	  tags: [{path: '/project/index1', name: '首页'}, {path: '/project/index2', name: '首页'}, {path: '/project/index3', name: '首页'}, {path: '/project/index3', name: '首页'}],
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
	  addTags(state, obj_item){
		  const obj = state.tags.find((item)=>{
			  return item.path === obj_item.path
		  })
		  if(!obj){
			 state.tags.push(obj_item)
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
				state.tags.splice(index, 1)
		  }
	  }
  },
  actions: {
	  async getInterfaces(content, params){
		  const response = await api.getInterfaces(params)
		  if (response.status === 200){
			  return response.data
		  }
	  }
  },
  modules: {
  }
})
