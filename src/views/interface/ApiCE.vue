<template>
  <el-scrollbar height="calc(100vh - 70px)">
	<div class='create_test'>
		  <el-form :model="apiForm">
			<div class='action'>
				<el-form-item>
				      <el-button type="primary" @click="()=>{this.$router.push({name: 'api'})}">返回</el-button>
				      <el-button type="primary" @click='saveApi'>保存</el-button>
				</el-form-item>
			</div>
			<div class='interface_info'>
				<el-divider content-position="left">接口基本信息</el-divider>
				<el-form :inline="true">
					<el-form-item label="接口名称">
						<el-input v-model="apiForm.name"></el-input>
					</el-form-item>
					<el-form-item label="所属服务">
						<el-select v-model="apiForm.service" clearable>
							<el-option v-for="service in service_list" :label='service.name' :value="service.id" />
						</el-select>
					</el-form-item>
					<el-form-item label="请求方法">
						<el-select v-model="apiForm.method" clearable>
							<el-option v-for="http_method in methods" :label='http_method' :value="http_method" />
						</el-select>
					</el-form-item>
					<el-form-item label="接口地址">
						<el-input v-model="apiForm.url" placeholder="url请以'/'开头" style="width: 250px;"/>
					</el-form-item>
					<el-form-item label="请求头">
						<el-select v-model="apiForm.headers" @change='setHeaderValue'>
							<el-option v-for="header_obj in header_list" :label='header_obj.name' :value="header_obj.id" />
						</el-select>
					</el-form-item>
				</el-form>
				
			</div>
			<el-divider content-position="left">接口请求信息</el-divider>
			<el-tabs :tab-position="position" class="demo-tabs">
				<el-tab-pane label="请求头(Headers)">
					<KeyTable :keyData='headerValue' :readOnly='true'></KeyTable>
				</el-tab-pane>
				<el-tab-pane label="查询参数(Params)">
					<KeyTable :keyData='apiForm.params' :readOnly='false'></KeyTable>
				</el-tab-pane>
				<el-tab-pane label="请求体(Body)">
					<el-radio-group v-model="bodyType">
						<el-radio label="json">json</el-radio>
						<el-radio label="data">data</el-radio>
					</el-radio-group>
					<BodyEdit v-model='apiForm.body'></BodyEdit>
				</el-tab-pane>
				<el-tab-pane label="前置脚本">
					 <el-row>
						 <el-col :span="20">
							<BodyEdit lang='python' v-model='testCaseForm.setup_script'></BodyEdit>
						 </el-col>
						 <el-col :span="4">
							 <el-divider>脚本模板</el-divider>
							 <div class='script'>
								 <div style="margin: 20px auto;"><el-button type="primary">预设全局变量</el-button></div>
								 <div style="margin: 20px auto;"><el-button type="primary">预设局部变量</el-button></div>
								 <div style="margin: 20px auto;"><el-button type="primary">调用全局函数</el-button></div>
								 <div style="margin: 20px auto;"><el-button type="primary">执行SQL查询</el-button></div>
							 </div>
						 </el-col>
					  </el-row>
				</el-tab-pane>
				<el-tab-pane label="后置脚本">
					<el-row>
						<el-col :span="20">
							<BodyEdit lang='python' v-model='testCaseForm.teardown_script'></BodyEdit>
						</el-col>
						<el-col :span="4">
							 <el-divider>脚本模板</el-divider>
							 <div class='script'>
								 <div style="margin: 20px auto;"><el-button type="primary">获取响应体</el-button></div>
								 <div style="margin: 20px auto;"><el-button type="primary">json数据提取</el-button></div>
								 <div style="margin: 20px auto;"><el-button type="primary">预设全局变量</el-button></div>
								 <div style="margin: 20px auto;"><el-button type="primary">预设局部变量</el-button></div>
								 <div style="margin: 20px auto;"><el-button type="primary">调用全局函数</el-button></div>
								 <div style="margin: 20px auto;"><el-button type="primary">执行SQL查询</el-button></div>
								 <div style="margin: 20px auto;"><el-button type="primary">断言状态码</el-button></div>
							 </div>
						</el-col>
					</el-row>
				</el-tab-pane>
			</el-tabs>
		  </el-form>
	</div>
  </el-scrollbar>
  
  
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen, CopyDocument, Top, Bottom} from '@element-plus/icons-vue'
import BodyEdit from '../../components/BodyEdit.vue'
import KeyTable from '../../components/KeyTable.vue'

export default{
	setup() {
		return {
			Edit,
			Delete,
			Plus,
			View,
			EditPen,
			CopyDocument,
			Top,
			Bottom,
		}
	},
	components: {
		BodyEdit,
		KeyTable,
	},
	data() {
		return {
			testCaseForm: {
				id:'',
				title: '',
				interface: '',
				request: '',
				headers: '',
				setup_script: '',
				teardown_script: '',
				file: '',
			},
			headersData: [],
			paramsData: [],
			methods: [
				'GET',
				'POST',
				'PUT',
				'DELETE',
			],
			key_type: ['Str', 'Number', 'Bool'],
			data: [],
			json_row_data: {
				key: '',
				// 0 固定值， 1 Faker
				generate: 0,
				type: 'Str',
				value: '',
				
			},
			bodyType: 'json',
			showEdit: false,
			position: 'top',
			service_list: [],
			header_list: [],
			headerValue: [],
			apiForm:{
				id: '',
				name: '',
				url: '',
				method: '',
				service: '',
				headers: '',
				json: '',
				data: '',
				body: '',
				params: [],
			},
		}
	},
	computed:{
		...mapState(['projectInfo']),
	},
	methods: {
		setHeaderValue(value){
			const index = this.header_list.findIndex(item=>{
				return item.id === value
			})
			this.headerValue = this.header_list[index].value
		},
		saveApi(){
			if(this.bodyType === 'json'){
				this.apiForm.json = this.apiForm.body
				this.apiForm.data = ''
			}else{
				this.apiForm.data = this.apiForm.body
				this.apiForm.json = ''
			}
			if(this.$route.query.id){
				this.updateApi()
			}else{
				this.createApi()
			}
		},
		async createApi(){
			const response = await this.$api.createApi(this.apiForm)
			if (response.status === 201){
				this.$router.push({name: 'api'})
			}
		},
		async updateApi(){
			const response = await this.$api.updateApi(this.apiForm.id, this.apiForm)
			if (response.status === 200){
				this.$router.push({name: 'api'})
			}
		},
		async getApi(id){
			const response = await this.$api.getApi(id)
			if (response.status === 200){
				this.apiForm = response.data.result
				this.setBody()
			}
		},
		setBody(){
			if(this.apiForm.json){
				this.apiForm.body = this.apiForm.json
			}else{
				this.bodyType = 'data'
				this.apiForm.body = this.apiForm.data
			}
		},
		async getServices(){
			const response = await this.$api.getServices({project: this.projectInfo.id})
			if (response.status === 200){
				this.service_list = response.data.results
			}
		},
		async getHeaders(){
			const response = await this.$api.getHeaders({project: this.projectInfo.id})
			if (response.status === 200){
				this.header_list = response.data.results
			}
		}
	},
	created() {
		this.getServices()
		this.getHeaders()
		if(this.$route.query.id){
			this.getApi(this.$route.query.id)
		}
	}
}

</script>

<style scoped>
	.action{
		float: right;
	}
	.create_test{
		margin: 20px 20px;
	}
	.interface_info{
		clear: both;
		/* margin-bottom: 40px; */
	}
	.create_test .el-input-group__append{
		background-color: white;
		box-shadow: none;
		border: none;
		/* padding: 0px; */
	}
	.script{
		text-align: center;
	}
	.script .el-button{
		width: 100px;
	}
	.json{
		overflow-x: hidden;
	}
</style>