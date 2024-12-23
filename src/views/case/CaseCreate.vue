<template>
	<div>
		<el-page-header @back="()=>{this.$router.push({name: 'case'})}" style='min-width: 400px'>
			  <template #content>
			    <div>
				  <span>新增测试用例</span>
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
			  	    <el-tab-pane label="用例基础信息" name="case_info">
			  			   <el-form :inline="false">
			  			   	<el-row :gutter="20">
			  			   	    <el-col :span="12">
			  			   			<el-form-item label="用例名称:">
			  			   				<el-input v-model="caseForm.name"></el-input>
			  			   			</el-form-item>
			  			   		</el-col>
			  			   	    <el-col :span="12">
			  			   			<el-form-item label="所属模块:">
			  			   				<el-cascader collapse-tags v-model='caseForm.module' :options="plant_module_list" :props="editProps" clearable  style="width: 100%;"/>
			  			   			</el-form-item>
			  			   		</el-col>
			  			   	</el-row>
			  			   	<el-row :gutter="20">
			  			   		<el-col :span="8">
			  			   			<el-form-item label="用例类型:">
			  			   				<el-select v-model="caseForm.type" placeholder="请选择用例类型" clearable>
			  			   					<el-option v-for="case_type in caseType" :label='case_type.label' :value="case_type.value" />
			  			   				</el-select>
			  			   			</el-form-item>
			  			   		</el-col>
			  			   		<el-col :span="8">
			  			   			<el-form-item label="用例标签:">
			  			   				<el-select v-model="caseForm.tag" placeholder="请选择用例标签" clearable multiple>
			  			   					<el-option v-for="tag in tag_list" :label='tag.name' :value="tag.id" />
			  			   				</el-select>
			  			   			</el-form-item>
			  			   		</el-col>
			  			   		<el-col :span="8">
			  			   			<el-form-item label="是否可作为造数用例:">
			  			   				<el-tooltip placement="right" effect="light">
			  			   				    <template #content> 建议正常场景的用例可开启开关用来测试数据构造</template>
			  			   				    <el-icon color='green'><InfoFilled /></el-icon>
			  			   				</el-tooltip>
			  			   				<el-switch v-model="caseForm.is_data_factory" />
			  			   			</el-form-item>
			  			   		</el-col>
			  			   		<el-col :span="8">
			  			   		</el-col>
			  			   	</el-row>
			  			   </el-form>
			  		   </el-tab-pane>
			  		   <el-tab-pane label="用例局部变量" name="local_params_info">
			  			   <KeyTable :keyData='caseForm.params' :readOnly='false'></KeyTable>
			  		   </el-tab-pane>
			  	    <el-tab-pane label="用例测试步骤" name="step_info">
						<div style="margin-bottom: 20px">
							<el-button :icon="Plus" size="small" type='primary' @click="handleTabsEdit" style='margin-left:20px'>新增用例步骤</el-button>
						</div>
						<el-tabs tab-position="left" class="demo-tabs" style='height:calc(100vh - 200px)' v-model="step_active_tab">
							<el-tab-pane v-for="step, index in caseForm.steps" :key="index" :label="step.desc" :name="index">
								  <el-tabs>
								  	<el-tab-pane label="步骤基础信息" >
								  		<el-form :inline="false">
								  			<el-row :gutter="20">
								  			    <el-col :span="12">
								  					<el-form-item label="步骤名称:">
								  						<el-input v-model="step.desc"></el-input>
								  					</el-form-item>
								  				</el-col>
								  			    <el-col :span="12">
								  					<el-form-item label="步骤关键字:">
														<el-cascader collapse-tags v-model='step.key' :options="actions" :props="editProps" style="width: 100%;" filterable @change="editApiParams(scope.$index, scope.row)"/>
								  					</el-form-item>
								  				</el-col>
								  			</el-row>
								  			<el-row :gutter="20">
								  				<el-col :span="8">
								  					<el-form-item label="用例类型:">
								  						<el-select v-model="caseForm.type" placeholder="请选择用例类型" clearable>
								  							<el-option v-for="case_type in caseType" :label='case_type.label' :value="case_type.value" />
								  						</el-select>
								  					</el-form-item>
								  				</el-col>
								  				<el-col :span="8">
								  					<el-form-item label="用例标签:">
								  						<el-select v-model="caseForm.tag" placeholder="请选择用例标签" clearable multiple>
								  							<el-option v-for="tag in tag_list" :label='tag.name' :value="tag.id" />
								  						</el-select>
								  					</el-form-item>
								  				</el-col>
								  				<el-col :span="8">
								  					<el-form-item label="是否可作为造数用例:">
								  						<el-tooltip placement="right" effect="light">
								  						    <template #content> 建议正常场景的用例可开启开关用来测试数据构造</template>
								  						    <el-icon color='green'><InfoFilled /></el-icon>
								  						</el-tooltip>
								  						<el-switch v-model="caseForm.is_data_factory" />
								  					</el-form-item>
								  				</el-col>
								  				<el-col :span="8">
								  					
								  				</el-col>
								  			</el-row>
								  		</el-form>
								  	</el-tab-pane>
								  	<el-tab-pane label="用例执行配置">
								  		<span>待完成</span>
								  		<!-- <ComStep :keyData='caseForm.setup' :actionKeys='actions'></ComStep> -->
								  	</el-tab-pane>
								  	<el-tab-pane label="用例局部变量">
								  		<KeyTable :keyData='caseForm.params' :readOnly='false'></KeyTable>
								  	</el-tab-pane>
								  	<!-- <el-tab-pane label="用例测试步骤">
								  		<ComStep :keyData='caseForm.steps' :actionKeys='actions'></ComStep>
								  	</el-tab-pane>
								  	<el-tab-pane label="用例后置步骤">
								  		<ComStep :keyData='caseForm.teardown' :actionKeys='actions'></ComStep>
								  	</el-tab-pane> -->
								  </el-tabs>
								  <template #label>
									  <span style='text-align: left'>
										<span>
											<span style='margin-right: 10px'>{{ index + 1}}.</span>
											<el-tooltip v-if='step.desc.length <= 14' effect="dark" :content="step.desc" placement="top-start">
												<span>{{ step.desc }}</span>
											</el-tooltip>
											<el-tooltip v-if='step.desc.length > 14' effect="dark" :content="step.desc" placement="top-start">
												<span>{{ step.desc.slice(0, 14) }}...</span>
											</el-tooltip>
										</span>
										<el-dropdown>
											<el-icon style='margin:3px 3px'><arrow-down /></el-icon>
											<template #dropdown>
											  <el-dropdown-menu>													
												<el-dropdown-item>新增</el-dropdown-item>
												<el-dropdown-item>复制</el-dropdown-item>
												<el-dropdown-item>上移</el-dropdown-item>
												<el-dropdown-item>下移</el-dropdown-item>
												<el-dropdown-item>删除</el-dropdown-item>
											  </el-dropdown-menu>
											</template>
										  </el-dropdown>
									  </span>
								  </template>
							</el-tab-pane>
						</el-tabs>
					</el-tab-pane>
			  	    <el-tab-pane label="用例执行记录" name="run_info">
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
import ComStep from '../../components/ComStep.vue'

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
		ComStep,
	},
	data() {
		return {
			active_tab: 'case_info',
			step_active_tab: 0, //步骤Tab默认的Tab名称
			case_logs: [],
			editDrawerVisible: false,
			caseType:[
				{
					value: 1,
					label: 'API',
				},
				{
					value: 2,
					label: 'WEB UI',
				},
				{
					value: 3,
					label: 'ANDROID UI',
				},
				{
					value: 4,
					label: 'IOS UI',
				},
			],
			editProps:{
				emitPath: false,
				value: 'id',
				label: 'name',
			},
			paramsData: [],
			tag_list: [],
			plant_module_list: [],
			data: [],
			json_row_data: {
				key: '',
				// 0 固定值， 1 Faker
				generate: 0,
				type: 'Str',
				value: '',
				
			},
			showEdit: false,
			position: 'top',
			actions: [],
			caseRunForm:{
				env_id: '',
				case_id: '',
			},
			// 步骤参数
			step_params: {
				desc: '您好呀！请输入测试步骤的描述', //步骤名称
				key: [],//步骤关键字值
				api_headers: [],
				api_body: '',
				step_after: false,
				body_type: 'json',
				api_params: [],
				extract: [],//数据提取参数
				check: [],//断言参数
				run: [],//是否执行参数
				loop: [],//循环执行参数
				until: [],
				params: [],//用例局部变量
				function_name: '', //函数名称
			},
			caseForm:{
				project: '',
				id: '',
				module: '',
				name: '',
				type: '',
				tag: '',
				steps: [],
				params: [],
				is_data_factory: false
			},
		}
	},
	computed:{
		...mapState(['projectInfo', 'env_id']),
	},
	methods: {
		handleTabsEdit(tag_name, action){
			this.caseForm.steps.push(JSON.parse(JSON.stringify(this.step_params)))
		},
		look_logs(){
			this.editDrawerVisible = true
			this.getCaseLogs()
		},
		run(){
			if(!this.env_id){
				ElMessage({message: '请选择执行环境', type: 'error'})
			}else{
				this.caseRun()
			}
		},
		saveCase(){
			if(this.$route.query.id && this.$route.name === 'caseEdit'){
				this.updateCase()
			}else{
				this.createCase()
			}
		},
		async getPlantModule(){
			const response = await this.$api.getAllPlantModule({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_module_list = response.data.results
			}
		},
		async createCase(){
			this.caseForm.project = this.projectInfo.id
			const response = await this.$api.createCase(this.caseForm)
			if (response.status === 201){
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async caseRun(){
			this.caseRunForm.env_id = this.env_id
			this.caseRunForm.case_id = this.$route.query.id
			const response = await this.$api.caseRun(this.caseRunForm)
			if (response.status === 200){
				ElMessage({message: "【" + this.caseForm.name + '】' + '用例执行中，请等待...', type: 'success'})
			}
		},
		async getCaseLogs(){
			const response = await this.$api.getCaseLogs({case: this.$route.query.id, size: 20})
			if (response.status === 200){
				this.case_logs = response.data.results
			}
		},
		async updateCase(){
			const response = await this.$api.updateCase(this.caseForm.id, this.caseForm)
			if (response.status === 200){
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async getCase(id){
			const response = await this.$api.getCase(id)
			if (response.status === 200){
				this.caseForm = response.data.result
			}
		},
		async getActions(){
			const response = await this.$api.getActions({project: this.projectInfo.id, isCase: true})
			if (response.status === 200){
				this.actions = response.data.results
			}
		},
		async getTags(){
			const response = await this.$api.getTags({project: this.projectInfo.id})
			if (response.status === 200){
				this.tag_list = response.data.results
			}
		},
	},
	created() {
		if(this.$route.query.id){
			this.getCase(this.$route.query.id)
		}
		this.getPlantModule()
		this.getActions()
		this.getTags()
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