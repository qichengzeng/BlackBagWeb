<template>
	<el-dialog v-model="apiExportVisible" title="导入接口文档" width="800">
	    <el-form :model="apiExportSet" label-position='top'>
			<el-form-item label="导入类型" label-width="70">
				<el-select v-model="apiExportSet.exportType" class="env" placeholder="请选择类型">
					<el-option label="open-api-json" value="open-api-json"/>
				</el-select>
			</el-form-item>
			<el-form-item label="所属服务">
				<el-select v-model="apiExportSet.service" placeholder="请选择" clearable :teleported='false'>
					<el-option v-for="service_obj in service_list.results" :label='service_obj.name' :value="service_obj.id" />
				</el-select>
			</el-form-item>
			<!-- <el-form-item label="所属模块">
				<el-cascader collapse-tags v-model='apiExportSet.module' :options="service_module_list" :props="moduleProps" clearable  style="width: 100%;"/>
			</el-form-item> -->
			<el-form-item label="uri前缀" label-width="70">
				<el-input v-model="apiExportSet.uri" placeholder="请输入uri前缀"></el-input>
			</el-form-item>
			<v-ace-editor v-model:value='apiExportSet.value' lang='json' theme='chrome' style="height: 400px" :options='editOption'/>
	    </el-form>
		<template #footer>
			<span class="dialog-footer">
				<el-button type="primary" @click="()=>{apiExportVisible = false}" style='margin-right:10px' >取消</el-button>
				<el-button type="primary" @click="exportApi">确定</el-button>
			</span>
	    </template>
	</el-dialog>
	<el-drawer v-model="CreateApiVisible"  direction="rtl" size="calc(100vw - 200px)" :show-close='true' destroy-on-close :title="apiTitle"  @close='()=>{this.isRunApi=false}'>
		<el-dialog v-model="responseStatusVisible" title="新增响应返回体" width="300" append-to-body='append_to_body' :show-close='show_close'>
		    <el-select
		        :disabled='disabled'
		        v-model="response_status"
		        filterable
		        allow-create
		        default-first-option
		        :reserve-keyword="false"
		        placeholder="请选择或输入响应状态码"
		      >
		        <el-option
		          v-for="item in http_status"
		          :key="item"
		          :label="item"
		          :value="item"
		        />
		      </el-select>
		    <template #footer>
		      <div class="dialog-footer">
		        <el-button @click="responseStatusVisible = false">取消</el-button>
		        <el-button @click="saveResponse">确定</el-button>
		      </div>
		    </template>
		</el-dialog>
		<div style="clear: both;" >
			<el-form :model="apiForm" style='margin:0' :disabled='readView' class='body' :rules="runRules" ref='runRef'>
				<el-row :gutter="20">
					<el-col :span="8">
						<el-form-item label="接口名称">
							<el-input v-model="apiForm.name"></el-input>
						</el-form-item>
					</el-col>
					<el-col :span="8" v-if='isRunApi'>
						<el-form-item label="所属模块">
							<el-cascader collapse-tags v-model='apiForm.module' :options="service_module_list" :props="moduleProps" clearable  style="width: 100%;"/>
						</el-form-item>
					</el-col>
					<el-col :span="16" v-if='!isRunApi'>
						<el-form-item label="所属模块">
							<el-cascader collapse-tags v-model='apiForm.module' :options="service_module_list" :props="moduleProps" clearable  style="width: 100%;"/>
						</el-form-item>
					</el-col>
					<el-col :span='8' v-if='isRunApi'>
						<el-form-item label="执行环境" label-width="100" prop="env_id">
							<el-select v-model="apiForm.env_id" class="env" placeholder="请选择环境">
								<el-option
								  v-for="item in env_list.results"
								  :key="item.id"
								  :label="item.name"
								  :value="item.id"
								/>
							</el-select>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col :span="4">
						<el-form-item label="所属服务" prop="service">
							<el-select v-model="apiForm.service" clearable>
								<el-option v-for="service in service_list.results" :label='service.name' :value="service.id" />
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span="4">
						<el-form-item label="请求方法" prop="method">
							<el-select v-model="apiForm.method" clearable>
								<el-option v-for="http_method in methods" :label='http_method' :value="http_method" />
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span="16">
						<el-form-item label="接口地址" prop="url">
							<el-input v-model="apiForm.url" placeholder="url请以'/'开头"/>
						</el-form-item>
					</el-col>
				</el-row>
				<div class='api_request_info'>
					<el-tabs v-model="active_request_tab" type="card" @tab-click="handleClick" style='background-color: white, margin: 0'>
						<el-tab-pane label="Headers" name="headers">
							<Header :tableData='apiForm.headers' :func_list='func_list'></Header>
						</el-tab-pane>
						<el-tab-pane label="Params" name="params">
							<Params :tableData='apiForm.params' :func_list='func_list'></Params>
						</el-tab-pane>
						<el-tab-pane label="Json" name="json">
							<el-row>
								<el-form-item label="JSON 根类型" >
									<el-select v-model="apiForm.api_json_type" style='width: 200px;'>
									   <el-option v-for="value in json_root_type" :label="value" :value="value" ></el-option>
									</el-select>
								</el-form-item>
							</el-row>
							<Json :tableData='apiForm.json' :func_list='func_list'></Json>
						</el-tab-pane>
						<el-tab-pane label="Data" name="data">
							<el-row>
								<el-form-item label="JSON 根类型" >
									<el-select v-model="apiForm.api_data_type" style='width: 200px;'>
									   <el-option v-for="value in json_root_type" :label="value" :value="value" ></el-option>
									</el-select>
								</el-form-item>
							</el-row>
							<Json :tableData='apiForm.data' :func_list='func_list'></Json>
						</el-tab-pane>
						<el-tab-pane label="Response" name="response" v-if='!isRunApi'>
							<el-tabs v-model="response_tab_active" type="card" editable @edit="addResponseTab">
							    <el-tab-pane v-for="(item, index) in apiForm.response" :key="index" :label="`Response[${item.response_status}]`" :name="index">
							       <Response :tableData='item.response_data' :func_list='func_list'></Response>
							    </el-tab-pane>
							</el-tabs>
						</el-tab-pane>
						<el-tab-pane label="Result" name="Result" v-if='isRunApi'>
							<el-tabs v-model="response_tab_active" type="card" editable @edit="addResponseTab">
							    <el-tab-pane v-for="(item, index) in apiForm.response" :key="index" :label="`Response[${item.response_status}]`" :name="index">
							       <Response :tableData='item.response_data' :func_list='func_list'></Response>
							    </el-tab-pane>
							</el-tabs>
						</el-tab-pane>
					</el-tabs>
				</div>
			</el-form>
		</div> 
		<template #footer>
		    <div style="flex: auto" v-if='!readView'>
			  <el-button type="primary" @click="()=>{this.CreateApiVisible=false; this.isRunApi=false; this.getApis()}">取消</el-button>
			  <el-button type="primary" @click='testApi' v-if='isRunApi'>执行</el-button>
		      <el-button v-if='(permission.has_add_permission || permission.has_edit_permission) && !isRunApi' type="primary" @click='saveApi' style='margin-right:15px' >保存</el-button>
		    </div>
		</template>
	</el-drawer>
	<div class="api">
	  <el-form :inline="true" :model="apiSearch" style="min-width: 1200px;" class='searchForm'>
		<el-form-item label="所属服务">
			<el-select v-model="apiSearch.service" placeholder="请选择所属服务" clearable :teleported='false'>
				<el-option v-for="service_obj in service_list.results" :label='service_obj.name' :value="service_obj.id" />
			</el-select>
		</el-form-item>
		<el-form-item label="所属模块" style="margin-right: 0px;" placeholder="请选择所属模块">
		</el-form-item>
		<el-cascader :teleported='false' collapse-tags v-model='apiSearch.module_list' :options="service_module_list" :props="props" clearable style="margin-bottom: 15px; margin-right: 32px;"/>
		<el-form-item label='接口名称'>
			<el-input v-model="apiSearch.name" placeholder="请输入接口名称" clearable ></el-input>
		</el-form-item>
		<el-form-item label="接口地址">
			<el-input v-model="apiSearch.url" placeholder="请输入接口地址" clearable ></el-input>
		</el-form-item>
		<el-form-item label="请求方法" aria-disabled="true">
			<el-select v-model="apiSearch.method" clearable :teleported='false' placeholder="请选择请求方法">
				<el-option v-for="http_method in methods" :label='method' :value="http_method" />
			</el-select>
		</el-form-item>
	  </el-form>
	  <div style="padding-top: 10px; padding-left: 15px; padding-bottom: 10px; background-color: white;" class='btn_right'>
		<el-button type="primary" @click="reset">重置</el-button>
		<el-button type="primary" @click="search">查询</el-button>
	  	<el-button v-if='permission.has_add_permission' @click="addApi"  type='primary'>新增</el-button>
	  	<el-button v-if='permission.has_add_permission' @click="apiExportVisible = true"  type='primary'>导入</el-button>
	  </div>
	  <el-table :data="api_list.results" class='table' :show-overflow-tooltip='true' size='small' :header-row-style="headerRowStyle">
		<el-table-column label="序号" width="70" type="index"/>
		<el-table-column label="接口名称" prop="name" min-width="100" align="center"/>
		<el-table-column label="请求方法" prop="method" width="80" align="center"/>
		<el-table-column label="接口地址" prop="url" min-width="200" align="center"/>
		<el-table-column label="所属服务" prop="service_name" min-width="100" align="center"/>
		<el-table-column label="模块名称" prop="module_name" min-width="100" align="center"/>
		<!-- <el-table-column label="平台名称" prop="plant_name" min-width="100" align="center"/> -->
		<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
		<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
		<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
		<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
		<el-table-column align="center" :width='calcMinWidth' label="操作">
			<template #default="scope">
			  <el-tooltip content="查看接口文档">
				<el-button v-if="permission.has_read_permission && !isCanChoose" :icon="View" size="small" @click="ViewApi(scope.row)" style="width: 36px; height: 24px;"></el-button>
			  </el-tooltip>
			  <el-tooltip content="编辑接口文档">
				 <el-button v-if="permission.has_edit_permission && !isCanChoose" :icon="EditPen" size="small" @click="editApi(scope.row)" style="width: 36px; height: 24px;"></el-button>
			  </el-tooltip>
			  <el-tooltip content="测试">
			  	 <el-button v-if="permission.has_read_permission && !isCanChoose" :icon="VideoPlay" size="small" @click="runApi(scope.row)" style="width: 36px; height: 24px;"></el-button>
			  </el-tooltip>
			  <el-tooltip content="删除接口文档">
				  <el-button v-if="permission.has_delete_permission && !isCanChoose" @click="deleteApi(scope.row.id)" size="small" :icon="Delete" style="width: 36px; height: 24px;"></el-button>
			  </el-tooltip>
			  <el-tooltip content="选择接口" append-to=".table">
				  <el-button v-if="isCanChoose === true" size="small" @click="chooseApiId(scope.row)" style="width: 36px; height: 24px;" :icon='Pointer'></el-button>
			  </el-tooltip>
			</template>
		</el-table-column>
	  </el-table>
	  <div style="margin: 10px">
	  	<el-pagination
	  	  v-model:current-page="page_size_params.page"
	  	  v-model:page-size="page_size_params.size"
	  	  :page-sizes="[10, 20, 30, 50]"
	  	  :hide-on-single-page="false"
	  	  layout="total, sizes, prev, pager, next, jumper"
	  	  :total="api_list.count"
	  	  @size-change="handleSizeChange"
	  	  @current-change="handleCurrentChange"
	  	/>
	  </div>
	</div>
</template>

<script>
import {VAceEditor} from 'vue3-ace-editor';
import 'ace-builds/src-noconflict/snippets/json';
import 'ace-builds/src-noconflict/mode-json';
import 'ace-builds/src-noconflict/snippets/python';
import 'ace-builds/src-noconflict/mode-python';
import 'ace-builds/src-noconflict/theme-chrome';
import 'ace-builds/src-noconflict/theme-monokai';
import 'ace-builds/src-noconflict/ext-language_tools';
import ace from 'ace-builds';
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen, UploadFilled, Pointer, VideoPlay} from '@element-plus/icons-vue'
import Params from './Params.vue'
import Header from './Header.vue'
import Json from './Json.vue'
import Response from './Response.vue'

export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo']),
		chooseApiVisible: {
			get(){
				return this.chooseApiVisible
			},
			set(value){
				this.$emit('update:chooseApiVisible', value)
			}
		},
		editOption(){
			return {
				enablesBasicAutocompletion: true,
				enableSnippets: true,
				enableLiveAutocompletion: true,
				tabSize: 4,
				fontSize: 18,
				useworker: true,
				ShowPrintMargin: false,
				enableMultiselect: true,
				showFoldwidgets: true,
				fadeFoldwidgets: true,
				wrap:true,
			}
		},
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission && !this.isCanChoose) visibleButtons += 2;
		  if (this.permission.has_edit_permission && !this.isCanChoose) visibleButtons += 1;
		  if (this.permission.has_delete_permission && !this.isCanChoose) visibleButtons += 1;
		  if (this.isCanChoose) visibleButtons += 1;
		  return Math.max(10, visibleButtons * 55);
		}
	},
	emits: ['update:chooseApiVisible', 'setApiData'],
	props: {
		'isCanChoose': {
			type: Boolean,
			default: false,
		},
		'apiId':{
			type: Infinity,
		}
	},
	data() {
		return {
			env_id: '',
			env_list: '',
			json_root_type: ['object', 'array'],
			active_request_tab: 'json',
			readView: false,
			isRunApi: false,
			responseStatusVisible: false,
			CreateApiVisible: false,
			apiTitle: '新增接口文档',
			apiExportSet:{
				service: '',
				exportType: 'open-api-json',
				uri: '',
				value: '',
				module: ''
			},
			runRules: {
				service: [{
					required: true,
					message: '请选择所属服务',
					trigger: 'change',
				}],
				method: [{
					required: true,
					message: '请选择请求方法',
					trigger: 'change',
				}],
				url: [{
					required: true,
					message: '请求地址不能为空',
					trigger: 'blur',
				}],
				env_id: [{
					required: true,
					message: '请选择执行环境',
					trigger: 'change',
				}],
			},
			moduleProps:{
				emitPath: false,
				value: 'id',
				label: 'name',
			},
			apiExportVisible: false,
			props: {
				multiple: true,
				emitPath: false,
				value: 'id',
				label: 'name',
			},
			methods: [
				'GET',
				'POST',
				'PUT',
				'DELETE',
				'HEAD',
				'OPTIONS',
				'PATCH'
			],
			response_status: '',
			apiForm:{
				id: '',
				module: '',
				name: '',
				url: '',
				method: '',
				service: '',
				env_id: '',
				headers: [],
				api_json_type: 'object',
				api_data_type: 'object',
				json: [],
				data_tree: [],
				json_tree: [],
				data: [],
				body: '',
				params: [],
				extract: [],
				check: [],
				response: [{
					'response_status': 200,
					'response_data': [],
				},]
			},
			http_status: [200, 403, 404, 410, 422, 500, 502, 503, 504],
			permission: {},
			apiSearch:{
				name: '',
				service: '',
				method: '',
				url: '',
				project: '',
				module_list: []
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增模块',
			isAdd: true,
			editDialogVisible: false,
			api_list: [],
			service_list: [],
			ViewVisible: false,
			plant_module_list: [],
			service_module_list: [],
			moduleSave:{
				project: '',
				name: '',
				plant: '',
				module: '',
			},
			role_names: [],
		}
	},
	setup() {
		return {
			Edit,
			Delete,
			Plus,
			View,
			EditPen,
			UploadFilled,
			Pointer,
			VideoPlay
		}
	},
	components: {
		VAceEditor,
		Json,
		Header,
		Response,
		Params
	},
	methods:{
		...mapActions(['getRolePermission']),
		handleCurrentChange(){
			this.getApis()
		},
		remove_vxe_table_info(){
			this.apiForm.json_tree = JSON.parse(JSON.stringify(this.apiForm.json))
			this.apiForm.data_tree = JSON.parse(JSON.stringify(this.apiForm.data))
			for (let index = this.apiForm.json.length - 1; index >= 0; index--) {
			  if(this.apiForm.json_tree[index].parentId !== null){
				  this.apiForm.json_tree.splice(index, 1)
			  }
			}
			this.delExtraInfo(this.apiForm.json_tree)
			for (let index = this.apiForm.data.length - 1; index >= 0; index--) {
			  if(this.apiForm.data_tree[index].parentId !== null){
				  this.apiForm.data_tree.splice(index, 1)
			  }
			}
			this.delExtraInfo(this.apiForm.data_tree)
		},
		delExtraInfo(data){
		  for (let index = 0; index < data.length; index++) {
			delete data[index]._X_ROW_CHILD
			delete data[index]._X_ROW_KEY
			if (data[index].hasOwnProperty('children')) {
			  this.delExtraInfo(data[index].children);
			}else{
			  delete data[index].children
			}
		  }
		},
		saveResponse(){
			this.apiForm.response.push({
				'response_status': this.response_status,
				'response_data': [],
			},)
			this.responseStatusVisible = false
		},
		async createApi(){
			const response = await this.$api.createApi(this.apiForm)
			if (response.status === 201){
				this.CreateApiVisible = false
				this.getApis()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async updateApi(){
			const response = await this.$api.updateApi(this.apiForm.id, this.apiForm)
			if (response.status === 200){
				this.CreateApiVisible = false
				this.getApis()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		testApi(){
			this.$refs['runRef'].validate(async (valid, fields)=>{
				if(valid){
					this.remove_vxe_table_info()
					const response = await this.$api.api_run(this.apiForm)
					if(response.status === 200){
						ElMessage({message: "执行完成", type: 'success'})
					}	
				}
			})
			
		},
		saveApi(){
			for (const index in this.apiForm.json){
				delete this.apiForm.json[index].children
				delete this.apiForm.json[index]._X_ROW_CHILD
				delete this.apiForm.json[index]._X_ROW_KEY
			}
			for (const index in this.apiForm.data){
				delete this.apiForm.data[index].children
				delete this.apiForm.data[index]._X_ROW_CHILD
				delete this.apiForm.data[index]._X_ROW_KEY
			}
			for (const index in this.apiForm.headers){
				delete this.apiForm.headers[index].children
				delete this.apiForm.headers[index]._X_ROW_CHILD
				delete this.apiForm.headers[index]._X_ROW_KEY
			}
			for (const index in this.apiForm.params){
				delete this.apiForm.params[index].children
				delete this.apiForm.params[index]._X_ROW_CHILD
				delete this.apiForm.params[index]._X_ROW_KEY
			}
			for (const key in this.apiForm.response) {
				for (const index in this.apiForm.response[key].response_data){
					delete this.apiForm.response[key].response_data[index].children
					delete this.apiForm.response[key].response_data[index]._X_ROW_CHILD
					delete this.apiForm.response[key].response_data[index]._X_ROW_KEY
				}
			}
			if(this.apiForm.id){
				this.updateApi()
			}else{
				this.createApi()
			}
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleSizeChange(){
			this.getApis()
		},
		exportApi(){
			this.apiExportVisible = false
			this.import_api()
		},
		search(){
			this.getApis()
		},
		reset(){
			for(let key in this.apiSearch){
				if(key === 'module_list'){
					this.apiSearch[key] = []
				}else{
					this.apiSearch[key] = ''
				}
			}
		},
		addResponseTab(index, action){
			if (action==='remove'){
				this.apiForm.response.splice(index, 1)
			}else{
				this.responseStatusVisible = true
				
			}
		},
		chooseApiId(apiData){
			this.$emit('update:chooseApiVisible', false)
			this.$emit('setApiData', apiData)
		},
		editApi(row_data){
			this.apiTitle = '编辑接口文档'
			this.readView = false
			this.apiForm = {...row_data}
			this.CreateApiVisible = true
		},
		runApi(row_data){
			this.apiTitle = '接口测试'
			this.isRunApi = true
			this.readView = false
			this.apiForm = {...row_data}
			this.getEnvs()
			this.CreateApiVisible = true
		},
		ViewApi(row_data){
			this.apiTitle = '查看接口文档'
			this.readView = true
			this.apiForm = {...row_data}
			this.CreateApiVisible = true
		},
		addApi(){
			// this.$router.push({name: 'apiCreate'})
			this.readView = false
			this.CreateApiVisible = true
		},
		async import_api(){
			this.apiExportSet.project = this.projectInfo.id
			const response = await this.$api.import_api(this.apiExportSet)
			if(response.status === 200){
				this.getApis()
				ElMessage({
				  type: 'success',
				  message: '导入成功',
				})
			}
		},
		async deleteApi(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteApi(id)
				  if (response.status === 204){
					  this.getApis()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getServices(){
			const response = await this.$api.getServices({project: this.projectInfo.id})
			if (response.status === 200){
				this.service_list = {...response.data}
			}
		},
		async getPlantModule(){
			const response = await this.$api.getAllPlantModule({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_module_list = response.data.results
			}
		},
		async getServiceModule(){
			const response = await this.$api.getAllServiceModule({project: this.projectInfo.id})
			if (response.status === 200){
				this.service_module_list = response.data.results
			}
		},
		async getApis(){
			this.apiSearch.project = this.projectInfo.id
			const data = Object.assign(this.apiSearch, this.page_size_params)
			this.apiSearch.module = this.apiSearch.module_list.join(',')
			const response = await this.$api.getApis(data)
			if (response.status === 200){
				this.api_list = {...response.data}
			}
		},
		async getEnvs(){
			const response = await this.$api.getEnvs({project: this.projectInfo.id})
			if (response.status === 200){
				this.env_list = {...response.data}
			}
		},
	},
	created() {
		if (!this.isCanChoose){
			this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
				this.permission = {...res.result}
			})
		}
		this.getServiceModule()
		this.getServices()
		this.getApis()
	}
}
</script>

<style scoped>
	.api{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.form_label {
		border-bottom-right-radius: 0;
		border-right: 0;
		border-top-right-radius: 0;
		align-items: center;
		background-color: var(--el-fill-color-light);
		border-radius: var(--el-input-border-radius);
		color: var(--el-color-info);
		display: inline-flex;
		justify-content: center;
		min-height: 100%;
		padding: 0 20px;
		position: relative;
		white-space: nowrap;
		border: 1;
		box-shadow: 1px 0 0 0 var(--el-input-border-color) inset,0 1px 0 0 var(--el-input-border-color) inset,0 -1px 0 0 var(--el-input-border-color) inset;
	}
	.api .searchForm{
		width: 100%;
		flex: 1;
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 5px;
	}
	.api .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.api .table{
		background-color: white;
		flex: 1;
	}
	.searchForm .el-input{
		width: 300px;
	}
	.searchForm .el-select{
		width: 300px;
	}
	.form .el-select{
		width: 300px;
	}
	.el-button{
		width: 70px;
	}
	.el-icon{
		margin-left: 10px;
	}
	::v-deep .searchForm .el-form-item__label, ::v-deep .body .el-form-item__label{
		width: 100px;
		border-top: 1px solid #dcdfe6;
		border-left: 1px solid #dcdfe6;
		border-bottom: 1px solid #dcdfe6;
		border-radius: 3px;
		align-items: center;
		background-color: var(--el-fill-color-light);
		color: var(--el-color-info);
		display: inline-flex;
		justify-content: center;
		min-height: 100%;
		padding: 0 20px;
		position: relative;
		white-space: nowrap;
	}
	
</style>
