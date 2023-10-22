<template>
    <el-menu
		  :default-active="$route.path"
		  background-color="white"
		  style="height: 100vh; position: fixed; overflow-y: auto; width: 200px;"
		  active-text-color="#409eff"
		  class="menu"
		  text-color="black"
		  router
		  @open="handleOpen"
		  @close="handleClose"
		>
		  <div class='title'>
		  	<img src="../assets/images/logo_black.png">
		  	<label>测试平台</label>
		  </div>
		  <el-sub-menu :index="key" v-for="menu_obj, key in menus" >
			<template #title>
				<el-icon><component :is="menu_obj.icon"></component></el-icon>
				<span>{{ menu_obj.name }}</span>
			</template>
			<el-menu-item :index="menu_child_obj.path" v-for="menu_child_obj in menu_obj.children" @click='addTag(menu_child_obj.path, menu_child_obj.name)'>
				<template #title>
					<el-icon><component :is="menu_child_obj.icon"></component></el-icon>
					<span>{{ menu_child_obj.name }}</span>
				</template>
			</el-menu-item>
		  </el-sub-menu>
	</el-menu>
</template>

<script>
import {mapState, mapActions, mapMutations} from 'vuex'
export default {
  props: {
    msg: String
  },
  data() {
  	return {
		menus: '',
  	}
  },
  computed: {
  	
  },
  methods: {
	  ...mapMutations(['addTags']),
	  addTag(path, name){
		  this.addTags({path: path, name: name})
	  },
	  async getPermssions(){
		  const response = await this.$api.getPermissions()
		  if (response.status === 200){
			  this.menus = {...response.data.result}
		  }
	  }
  },
  created() {
	  this.getPermssions()
	  const topic_info = window.localStorage.getItem('topic_info')
	  if (topic_info){
	  	this.topicValue = JSON.parse(topic_info).name
	  }
  }
}
</script>

<style scoped>
	.title {
		margin: unset;
		height: 60px;
		color: black;
	}
	.title img{
		position: relative;
		top: 10px;
		left: 23px;
		width: 50px;
		height: 32px;
	}
	.title label {
		position: relative;
		left: 30px;
		top: 12px;
		display: inline-block;
		font-size: 20px;
		font-style: italic;
		vertical-align: 11px;
	}
</style>
