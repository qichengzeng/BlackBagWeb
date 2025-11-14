<template>
	<el-dialog v-model="runTimesVisible" title="执行套件" width="400">
	    <el-form :model="runSuiteForm" label-position='left'>
			<el-form-item label="执行环境" label-width="100">
				<el-select v-model="runSuiteForm.env_id" class="env" placeholder="请选择环境">
					<el-option
					  v-for="item in env_list.results"
					  :key="item.id"
					  :label="item.name"
					  :value="item.id"
					/>
				</el-select>
			</el-form-item>
			<el-form-item label="测试报告名称" label-width="100">
				<el-input v-model='runSuiteForm.title' placeholder="请输入测试报告名称"></el-input>
			</el-form-item>
			<el-form-item label="是否并发执行" label-width="100">
				<el-select v-model="runSuiteForm.is_async" >
					<el-option label='是' :value='true'/>
					<el-option  label='否' :value='false' />
				</el-select>
			</el-form-item>
			<el-form-item label="并发数" label-width="100" v-if='runSuiteForm.is_async'>
				<el-input-number v-model="runSuiteForm.count" :min="1" :max="4" style="width: 100%;"/>
			</el-form-item>
	    </el-form>
	    <template #footer>
			<span class="dialog-footer">
				<el-button @click="runTimesVisible = false">取消</el-button>
				<el-button type="primary" @click="caseRun">执行</el-button>
			</span>
	    </template>
	</el-dialog>
	<div class="suite">
	  <el-form  :model="suiteSearch" label-width="80px" class='searchForm'>
		  <el-row :gutter='20'>
		  	<el-col :span='6'>
		  		<el-form-item label="套件名称">
		  			<el-input v-model="suiteSearch.name" placeholder="请输入套件名称" clearable/>
		  		</el-form-item>
		  	</el-col>
		  	<el-col :span='6'>
		  		<el-form-item label="创建人">
		  			<el-select v-model="suiteSearch.create_by" placeholder="请选择创建人" clearable filterable>
		  				<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
		  			</el-select>
		  		</el-form-item>
		  	</el-col>
		  	<el-col :span='6'>
		  		<el-form-item label="更新人">
		  			<el-select v-model="suiteSearch.update_by" placeholder="请选择更新人" clearable filterable>
		  				<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
		  			</el-select>
		  		</el-form-item>
		  	</el-col>
		  	<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
		  		<el-button  @click="reset">重置</el-button>
		  		<el-button type="primary" @click="search">查询</el-button>
		  	</div>
		  </el-row>
		<!-- <el-form-item label="套件类型">
			<el-select v-model="suiteSearch.type" placeholder="请选择套件类型" clearable>
				<el-option v-for="case_type in caseType" :label='case_type.label' :value="case_type.value" />
			</el-select>
		</el-form-item> -->
	  </el-form>
	  <el-dialog v-model="editDialogVisible" :show-close="false" :title="title" width="800" style="max-height: 820px;">
		  <el-form :model="SuiteSave" label-position='top' :disabled=tagView :rules="suiteRules" ref='suiteRef'>
			    <el-row :gutter="20">
					<el-col :span='12'>
						<el-form-item label="套件名称" prop='name'>
							<el-input v-model="SuiteSave.name" autocomplete="off" placeholder="请输入套件名称"/>
						</el-form-item>
					</el-col>
					<el-col :span='12'>
						<el-form-item label="套件类型" prop='type'>
							<el-select v-model="SuiteSave.type" placeholder="请选择套件类型" clearable @change='change' multiple>
								<el-option v-for="case_type in caseType" :label='case_type' :value="case_type" />
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span='12'>
						<el-form-item label="是否需要Web执行器" >
							<el-select  v-model="SuiteSave.web_executor" placeholder="请选择WEB执行器" clearable>
								<el-option v-for="obj in web_executor_list" :label='obj.name' :value="obj.id" />
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span='12'>
						<el-form-item label="是否需要App执行器">
							<el-select  v-model="SuiteSave.app_executor" placeholder="请选择APP执行器" clearable>
								<el-option v-for="obj in android_executor_list" :label='obj.device_name' :value="obj.id" />
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span='12'>
						<el-form-item label="用例失败重试次数" prop='rerun_times'>
							<el-input-number v-model="SuiteSave.rerun_times" :precision="0" :step="1" :min='0' :max="3" style='width: 100%;'/>
						</el-form-item>
					</el-col>
					<el-col :span='12'>
						<el-form-item label="是否推送消息" prop='push_msg'>
							<el-select  v-model="SuiteSave.push_msg" placeholder="请选择" clearable>
								<el-option label='是' :value="true" />
								<el-option label='否' :value="false" />
							</el-select>
						</el-form-item>
					</el-col>
				</el-row>
				<!-- <el-form-item label="是否多任务并发执行">
					<el-select v-model="SuiteSave.is_multi">
						<el-option label='否' :value="false" />
						<el-option label='是' :value="true" />
					</el-select>
				</el-form-item> -->
				<el-form-item label="套件条件">
					<SuiteCondition :keyData='SuiteSave.conditions'></SuiteCondition>
				</el-form-item>
		  </el-form>
		  <template #footer>
			<span class="dialog-footer" v-if='!tagView'>
			  <el-button @click="editDialogVisible = false">取消</el-button>
			  <el-button type="primary" @click="save" v-if='permission.has_add_permission || permission.has_eidt_permission'>保存</el-button>
			</span>
		  </template>
	  </el-dialog>
	   <div style="background-color: white; padding-bottom: 10px;">
		   <div style="padding-top: 10px; padding-right: 20px; padding-bottom: 10px; background-color: white; display: flex; justify-content: flex-end;" class='btn_right'>
		   	<el-button v-if='permission.has_add_permission' @click="addSuite" type="primary" >新增</el-button>
		   </div>
		   <el-table :max-height='550' :data="suite_list.results" class='table'  :header-row-style="headerRowStyle" :show-overflow-tooltip='true'>
		   		<el-table-column label="序号" width="70" type="index" align="center"/>
		   		<el-table-column label="套件名称" prop="name" min-width="100" align="center"/>
		   		<el-table-column label="套件类型" prop="type" width="180" align="center"/>
		   		<el-table-column label="用例失败重试" prop="rerun_times" width="150" align="center"/>
		   		<el-table-column label="创建人" prop="create_by_name"  width="150" align="center"/>
		   		<el-table-column label="更新人" prop="update_by_name"  width="150" align="center"/>
		   		<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
		   		<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
		   		<el-table-column align="center" :width='calcMinWidth' label="操作" fixed="right">
		   			<template #default="scope">
		   			  <el-tooltip content="查看用例" >
		   			  	 <el-button v-if="permission.has_read_permission" :icon="View" @click="viewSuite(scope.row)" style="width: 36px; height: 24px;"></el-button>
		   			  </el-tooltip>
		   			  <el-tooltip content="执行用例" >
		   			  	 <el-button v-if="permission.has_eidt_permission || permission.has_add_permission" :icon="VideoPlay" @click="run(scope.row)" style="width: 36px; height: 24px;"></el-button>
		   			  </el-tooltip>
		   			  <el-tooltip content="编辑用例" >
		   			  	 <el-button v-if="permission.has_edit_permission" :icon="EditPen" @click="editSuite(scope.row)" style="width: 36px; height: 24px;"></el-button>
		   			  </el-tooltip>
		   			  <el-tooltip content="删除用例">
		   			    <el-button v-if="permission.has_delete_permission" @click="deleteSuite(scope.row.id)" size="small" :icon="Delete" style="width: 36px; height: 24px;"></el-button>
		   			  </el-tooltip>
		   			</template>
		   		</el-table-column>
		   </el-table>
		   <div style="margin: 10px;float: right; padding-top: 10px;">
		   	<el-pagination
		   	  v-model:current-page="page_size_params.page"
		   	  v-model:page-size="page_size_params.size"
		   	  :page-sizes="[10, 20, 30, 50]"
		   	  :hide-on-single-page="false"
		   	  layout="total, sizes, prev, pager, next, jumper"
		   	  :total="suite_list.count"
		   	  @size-change="handleSizeChange"
		   	  @current-change="handleCurrentChange"
		   	/>
		   </div>
	   </div>
	  
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, VideoPlay, Plus, EditPen, Cpu} from '@element-plus/icons-vue'
import SuiteCondition from '../../components/SuiteCondition.vue'
import * as common from '../../utils/common.js'
export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo', 'env_id']),
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission) visibleButtons += 1;
		  if (this.permission.has_edit_permission && this.permission.has_add_permission){
			  visibleButtons += 2
		  }else if(this.permission.has_edit_permission){
			  visibleButtons += 2
		  }else{
			   visibleButtons += 1
		  }
		  if (this.permission.has_delete_permission) visibleButtons += 1;
		  return Math.max(10, visibleButtons * 65);
		}
	},
	components: {
		SuiteCondition
	},
	data() {
		return {
			tagView: false,
			permission: {},
			suiteSearch:{
				name: '',
				project: '',
				type: '',
				create_by: '',
				update_by: '',
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			runTimesVisible: false,
			title: '新增请求头',
			isAdd: true,
			editDialogVisible: false,
			suite_list: [],
			plant_module_list: [],
			module_list: [],
			ViewVisible: false,
			caseType:['API','WEB_UI', 'APP_UI'],
			runSuiteForm: {
				env_id: '',
				is_async: false,
				suite_id: '',
				count: 1,
				title: ''
				
			},
			env_list: [],
			web_executor_list: [],
			android_executor_list: [],
			ios_executor_list: [],
			SuiteSave:{
				project: '',
				name: '',
				type: [],
				web_executor: '',
				app_executor: '',
				is_multi: false,
				conditions: [],
				rerun_times: 0,
			},
			suiteRules: {
				name: [{
					required: true,
					message: '套件名称不能为空',
					trigger: 'blur',
				}],
				type: [{
					required: true,
					message: '请选择套件类型',
					trigger: 'change',
				}],
				push_msg: [{
					required: true,
					message: '请选择是否推送消息',
					trigger: 'change',
				}],
				rerun_times: [{
					required: true,
					message: '失败重试次数不能为空',
					trigger: 'blur',
				}],
			},
			role_names: [],
		}
	},
	setup() {
		return {
			VideoPlay,
			Delete,
			Plus,
			View,
			EditPen,
			Cpu
		}
	},
	methods:{
		...mapActions(['getRolePermission']),
		run(obj){
			this.runTimesVisible = true
			this.runSuiteForm.suite_id = obj.id
		},
		caseRun(){
			if(!this.runSuiteForm.env_id){
				ElMessage({message: '请选择执行环境', type: 'error'})
				return 
			}
			this.runSuite()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		async runSuite(){
			this.runTimesVisible = false
			const response = await this.$api.runSuite(this.runSuiteForm)
			ElMessage({message: '套件执行中，可在报告模块查看进度', type: 'success'})
		},
		handleCurrentChange(){
			this.getSuites()
		},
		handleSizeChange(){
			this.getSuites()
		},
		search(){
			this.getSuites()
		},
		reset(){
			for(let key in this.suiteSearch){
				this.suiteSearch[key] = ''
			}
		},
		editSuite(row_data){
			this.isAdd = false
			this.tagView = false
			this.title = '编辑套件'
			this.getSuite(row_data.id)
			this.editDialogVisible = true
			this.$refs.suiteRef.resetFields();
		},
		viewSuite(row_data){
			this.isAdd = false
			this.title = '查看套件'
			this.tagView = true
			this.getSuite(row_data.id)
			this.editDialogVisible = true
		},
		addSuite(){
			this.title = '新增套件'
			this.tagView = false
			this.editDialogVisible = true
			this.isAdd = true
			this.$refs.suiteRef.resetFields();
		},
		change(){
			if (this.SuiteSave.type ===2){
				this.getWebExecutors()
			}else if(this.SuiteSave.type === 3){
				this.getAppExecutors(1)
			}else if(this.SuiteSave.type === 4){
				this.getAppExecutors(2)
			}
		},
		save(){
			if(common.hasEmptyValues(this.SuiteSave.conditions, ['value', 'method', 'andOr'])){
				ElMessage({message: "请完善套件条件表格数据，所有字段都必填", type: 'error'})
			}else if (this.isAdd){
				this.createSuite()
			}else{
				this.updateSuite()
			}
		},
		async createSuite(){
			this.$refs['suiteRef'].validate(async (valid, fields)=>{
				if(valid){
					this.SuiteSave.project = this.projectInfo.id
					const response = await this.$api.createSuite(this.SuiteSave)
					if(response.status === 201){
						this.editDialogVisible = false
						this.getSuites()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updateSuite(){
			this.$refs['suiteRef'].validate(async (valid, fields)=>{
				if(valid){
					this.SuiteSave.project = this.projectInfo.id
					const response = await this.$api.updateSuite(this.SuiteSave.id, this.SuiteSave)
					if(response.status === 200){
						this.editDialogVisible = false
						this.getSuites()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async deleteSuite(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteSuite(id)
				  if (response.status === 204){
					  this.getSuites()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getSuite(id){
			const response = await this.$api.getSuite(id)
			if (response.status === 200){
				this.SuiteSave = {...response.data.result}
			}
		},
		async getSuites(){
			this.suiteSearch.project = this.projectInfo.id
			this.SuiteSave.project = this.projectInfo.id
			const response = await this.$api.getSuites(Object.assign(this.suiteSearch, this.page_size_params))
			if (response.status === 200){
				this.suite_list = {...response.data}
			}
		},
		async getWebExecutors(){
			const response = await this.$api.getWebExecutors({project: this.projectInfo.id, type: 2})
			if (response.status === 200){
				this.web_executor_list = [...response.data.results]
			}
		},
		async getAndroidExecutors(){
			const response = await this.$api.getAppExecutors({project: this.projectInfo.id, platform_name: 1})
			if (response.status === 200){
				this.android_executor_list = [...response.data.results]
			}
		},
		async getIosExecutors(){
			const response = await this.$api.getAppExecutors({project: this.projectInfo.id, platform_name: 1})
			if (response.status === 200){
				this.ios_executor_list = [...response.data.results]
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
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getSuites()
		this.getWebExecutors()
		this.getAndroidExecutors()
		this.getIosExecutors()
		this.getEnvs()
	}
}
</script>

<style scoped>
	.suite{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.suite .searchForm{
	/* 	width: 100%;
		flex: 1; */
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 10px;
	}
	.suite .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.suite .table{
		background-color: white;
		/* width: calc(100vw - 260px); */
		flex: 1;
		margin-right: 50px;
		margin-left: 20px;
	}
	/* .searchForm .el-input{
		width: 250px;
	}
	.searchForm .el-select{
		width: 250px;
	} */
	.dialog .el-input{
		width: 300px;
	}
	.dialog .el-select{
		width: 300px;
	}
	/deep/ .dialog .el-input__wrapper{
		width: 270px;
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
	/* ::v-deep .searchForm .el-form-item__label{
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
	} */
</style>
