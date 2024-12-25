<template>
	<div>
		<el-page-header @back="()=>{this.$router.push({name: 'api'})}" style='min-width: 400px'>
			  <template #content>
			    <div>
				  <span>新增接口</span>
			    </div>
			  </template>
			  <template #extra>
			    <div class="flex items-center">
			      <el-button v-if="$route.name === 'caseEdit'" type="primary" @click="run">执行</el-button>
			      <el-button v-if="$route.name === 'caseEdit'" type="primary" @click="look_logs">查看</el-button>
			      <el-button type="primary" @click='saveCase' style='margin-right:30px'>保存</el-button>
			    </div>
			  </template>
			  <el-form :model="caseForm" style='margin:0'>
			  	<el-tabs v-model="active_tab" type="card" @tab-click="handleClick" style='background-color: white, margin: 0'>
			  	    <el-tab-pane label="接口基础信息" name="api_base_info">
						<el-row :gutter="20">
							<el-col :span="12">
								<el-form-item label="接口名称:">
									<el-input v-model="apiForm.name"></el-input>
								</el-form-item>
							</el-col>
							<el-col :span="12">
								<el-form-item label="所属模块:">
									<el-cascader collapse-tags v-model='apiForm.module' :options="plant_module_list" :props="editProps" clearable  style="width: 100%;"/>
								</el-form-item>
							</el-col>
						</el-row>
						<el-row :gutter="20">
							<el-col :span="4">
								<el-form-item label="所属服务:">
									<el-select v-model="apiForm.service" clearable>
										<el-option v-for="service in service_list" :label='service.name' :value="service.id" />
									</el-select>
								</el-form-item>
							</el-col>
							<el-col :span="4">
								<el-form-item label="请求方法:">
									<el-select v-model="apiForm.method" clearable>
										<el-option v-for="http_method in methods" :label='http_method' :value="http_method" />
									</el-select>
								</el-form-item>
							</el-col>
							<el-col :span="12">
								<el-form-item label="接口地址:">
									<el-input v-model="apiForm.url" placeholder="url请以'/'开头"/>
								</el-form-item>
							</el-col>
							<el-col :span="4">
								<el-form-item label="请求头:">
									<el-select v-model="apiForm.headers" @change='setHeaderValue'>
										<el-option v-for="header_obj in header_list" :label='header_obj.name' :value="header_obj.id" />
									</el-select>
								</el-form-item>
							</el-col>
							<div class='api_request_info'>
								<el-tabs v-model="active_request_tab" type="card" @tab-click="handleClick" style='background-color: white, margin: 0'>
									<el-tab-pane label="Headers" name="headers"></el-tab-pane>
									<el-tab-pane label="Params" name="params"></el-tab-pane>
									<el-tab-pane label="Json" name="json">
										<Json :tableData='apiForm.json'></Json>
									</el-tab-pane>
									<el-tab-pane label="Data" name="data"></el-tab-pane>
								</el-tabs>
							</div>
						</el-row>
						<el-tab-pane label="接口执行配置" name="api_run_config"></el-tab-pane>
			  		</el-tab-pane>
			  	</el-tabs>
			  </el-form>
			</el-page-header>
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen, CopyDocument, Top, Bottom} from '@element-plus/icons-vue'
import BodyEdit from '../../components/BodyEdit.vue'
import KeyTable from '../../components/KeyTable.vue'
import Extract from '../../components/Extract.vue'
import Check from '../../components/Check.vue'
import Args from '../../components/Args.vue'
import IsRun from '../../components/IsRun.vue'
import Loop from '../../components/Loop.vue'
import Until from '../../components/Until.vue'
import Json from '../../components/Json.vue'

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
		Extract,
		Check,
		Extract,
		Args,
		IsRun,
		Loop,
		Until,
		Json,
	},
	data() {
		return {
			methods: [
				'GET',
				'POST',
				'PUT',
				'DELETE',
			],
			active_tab: 'api_base_info',
			active_request_tab: 'json',
			editProps:{
				emitPath: true,
				value: 'id',
				label: 'name',
			},
			header_list: [],
			service_list: [],
			paramsData: [],
			tag_list: [],
			plant_module_list: [],
			data: [],
			position: 'top',			
			apiForm:{
				id: '',
				module: '',
				name: '',
				url: '',
				method: '',
				service: '',
				headers: [],
				json: [],
				data: [],
				body: '',
				params: [],
				extract: [],
				check: [],
			},
		}
	},
	computed:{
		...mapState(['projectInfo', 'env_id']),
	},
	methods: {
		async getPlantModule(){
			const response = await this.$api.getAllPlantModule({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_module_list = response.data.results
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
				if(this.$route.query.id){
					this.getApi(this.$route.query.id)
				}
			}
		}
	},
	created() {
		if(this.$route.query.id){
			this.getCase(this.$route.query.id)
		}
		this.getServices()
		this.getHeaders()
		this.getPlantModule()
	}
}

</script>

<style scoped>
	/deep/.el-tabs--left .el-tabs__item.is-left{
		justify-content: flex-start;
	}
	/deep/.el-page-header.is-contentful .el-page-header__main {
		margin: 4px
	}
	.demo-tabs > .el-tabs__content {
	  padding: 32px;
	  color: #6b778c;
	  font-size: 32px;
	  font-weight: 600;
	}

	/deep/ .el-page-header__content{
		color: #409eff
	}
	.create_case .el-input-group__append{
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