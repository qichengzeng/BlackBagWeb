<template>
  <div class='main_menu'>
	  <el-dialog v-model="topicIsShow" title="主题设置" width='260px'>
		  <el-radio-group v-model="topicValue" class="ml-4" @change="saveTopic">
		        <el-radio label="black" size="large">黑白主题</el-radio>
		        <el-radio label="blue" size="large">蓝白主题</el-radio>
				<el-radio label="green" size="large">绿白主题</el-radio>
				<el-radio label="yellow" size="large">黄白主题</el-radio>
		  </el-radio-group>
	  </el-dialog>
	  <el-menu
	          :default-active="$route.path"
			  :background-color="topic[topicValue].backgroundColor"
			  style="height: 100vh;"
			  :collapse="collapse"
			  :active-text-color="topic[topicValue].activeTextColor"
	          class="el-menu-vertical-demo"
			  text-color="black"
			  router
	          @open="handleOpen"
	          @close="handleClose"
	        >
			  <div class="top">
			  	  <div class='home_logo'>
					  <el-tooltip effect="light" :content="expand" placement="right-start">
						  <el-icon :style="{color: topic[topicValue].style}" :size="32" @click='set_menu'><Menu /></el-icon>
					  </el-tooltip>
			  	  </div>
			  	  <div :id='user_logo' v-on:mouseover="play_menu" v-on:mouseout="display_menu">
					  <el-icon :style="{color: topic[topicValue].style}" :size="32" @click='set_menu'><UserFilled /></el-icon>
<!-- 			  		  <img src="../assets/images/user.png" style="background: #409eff;">
 -->			  		  <div id='home_menu'>
			  		  	<ul>
			  		  		<li @click="toProjects">选择项目</li>
							<li @click="setTopic">主题设置</li>
			  		  		<li @click="exitLogin">退出登录</li>
			  		  	</ul>
			  		  </div>
			  	  </div>
			  </div>
			  <el-menu-item index="/project/index">
			    <el-icon><HomeFilled /></el-icon>
			    <span>项目首页</span>
			  </el-menu-item>
			  <el-sub-menu index="1">
				<template #title>
					<el-icon><Operation /></el-icon>
					<span>接口管理</span>
				</template>
				<el-menu-item index="/project/interface">
				  <el-icon><More /></el-icon>
				  <span>接口列表</span>
				</el-menu-item>
			  </el-sub-menu>
			  <el-sub-menu index="2">
				<template #title>
				    <el-icon><SetUp /></el-icon>
				    <span>用例管理</span>
				</template>
				<el-menu-item index="/project/test/create">
				    <el-icon><Plus /></el-icon>
				    <span>新建用例</span>
				</el-menu-item>
				<el-menu-item index="/project/test">
				    <el-icon><More /></el-icon>
				    <span>用例列表</span>
				</el-menu-item>
			  </el-sub-menu>
	          <el-menu-item index="/project/testsence">
	            <el-icon><OfficeBuilding /></el-icon>
	            <span>场景管理</span>
	          </el-menu-item>
			  <el-menu-item index="/project/env">
			    <el-icon><HelpFilled /></el-icon>
			    <span>环境管理</span>
			  </el-menu-item>
			  <el-menu-item index="/project/testplan">
			    <el-icon><Collection /></el-icon>
			    <span>计划管理</span>
			  </el-menu-item>
			  <el-menu-item index="/project/task">
			    <el-icon><setting /></el-icon>
			    <span>定时任务</span>
			  </el-menu-item>
			  <el-menu-item index="/project/bug">
			    <el-icon><TrendCharts /></el-icon>
			    <span>bug管理</span>
			  </el-menu-item>
			  <el-menu-item index="/project/report">
			    <el-icon><Histogram /></el-icon>
			    <span>测试报表</span>
			  </el-menu-item>
	        </el-menu>
  </div>
</template>

<script>

export default {
  props: {
    msg: String
  },
  data() {
  	return {
		expand: '收起',
  		collapse: false,
		user_logo: 'user_logo',
		topicIsShow: false,
		topicValue: 'black',
		topic: {
			blue: {
				backgroundColor: 'royalblue',
				activeTextColor: 'yellow',
				style: "white"
			},
			black: {
				backgroundColor: 'white',
				activeTextColor: '#409eff',
				style: "#409eff"
			},
			green: {
				backgroundColor: '#669999',
				activeTextColor: 'yellow',
				style: "#409eff",
			},
			yellow: {
				backgroundColor: '#FFFF33',
				activeTextColor: '#6666CC',
				style: "#66CC00",
			}
		}
  	}
  },
  computed: {
  	
  },
  methods: {
	  set_menu(){
		  if(!this.collapse){
			this.expand = '展开'
		  	this.user_logo = 'user_logo_none'
		  }else{
		  	this.user_logo = 'user_logo'
			this.expand = '收起'
		  }
		  this.collapse = !this.collapse
		  
	  },
	  play_menu(){
	  	document.getElementById('home_menu').style='display:block;'
	  },
	  display_menu(){
	  	document.getElementById('home_menu').style='display:none;'
	  },
	  toProjects(){
		  this.$router.push({name: 'projects'})
	  },
	  exitLogin(){
		  this.$router.push({name: 'login'})
	  },
	  setTopic(){
		  const topic_info = window.localStorage.getItem('topic_info')
		  if (topic_info){
		  	this.topicValue = JSON.parse(topic_info).name
		  }
		  this.topicIsShow = true
	  },
	  saveTopic(value){
		  window.localStorage.setItem('topic_info', JSON.stringify({name: this.topicValue}))
		  this.topicIsShow = false
	  }
  },
  created() {
	  const topic_info = window.localStorage.getItem('topic_info')
	  if (topic_info){
	  	this.topicValue = JSON.parse(topic_info).name
	  }
  }
}
</script>

<style scoped>
	.top{
		height: 50px;
		min-width: 200px;
		border-bottom: 1px solid white;
		margin-bottom: 20px;
		box-sizing: border-box;
		
	}
	.home_logo{
		float: left;
		width: 100px;
		padding: 9px 17px 9px 15px;
		box-sizing: border-box;
	}
	/* #user_logo img{
		width: 32px;
		height: 32px;
	} */
	#user_logo{
		float: right;
		width: 100px;
		padding: 9px 29px;
		box-sizing: border-box;
	}
	#user_logo_none{
		display: none;
	}
	#home_menu {
		display: none;
		width: 90px;
		height: 70px;
		position: relative;
		top: -5px;
		left: -28px;
		z-index: 1000;
	}
	#home_menu ul{
		list-style: none;
		width: 90px;
		background-color: white;
		padding-top: 10px;
		padding-left: 0;
		border-radius: 8px;
		z-index: 1000px;
		box-shadow: 0 8px 30px rgba(0,80,179,.12);
	}
	#home_menu ul li {
		width: 90px;
		padding-bottom: 10px;
		text-align: center;
		color: black;
	}
	#home_menu ul li:hover{
		color: royalblue;
	}
	.main_menu{
		height: 100%;
 
	}
	/* .main_menu span{
		font-size: 16px;
	} */
</style>
