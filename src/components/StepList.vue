<template>
	<div class="step">
		<el-card style='margin-bottom: 10px; overflow: visible;'>
			<el-form  :model="stepSearch"  label-width="80px" class='searchForm'>
					<el-row :gutter="20">
						<el-col :span='6'>
							<el-form-item label="步骤类型">
								<el-select v-model="stepSearch.type"    clearable placeholder="请选择步骤类型" :teleported='false'>
									<el-option v-for="(value, key) in StepType" :label="key" :value="value" ></el-option>
								</el-select>
							</el-form-item>
						</el-col>
						<el-col :span='6'>
							<el-form-item label="步骤名称">
								<el-input v-model="stepSearch.desc" placeholder="请输入步骤名称" clearable />
							</el-form-item>
						</el-col>
						<el-col :span='6'>
							<el-form-item label="创建人">
								<el-select v-model="stepSearch.create_by" placeholder="请选择创建人" :teleported='false' clearable filterable :placement='top'>
									<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
								</el-select>
							</el-form-item>
						</el-col>
						<el-col :span='6'>
							<el-form-item label="更新人">
								<el-select v-model="stepSearch.update_by" placeholder="请选择更新人" clearable filterable :teleported='false'>
									<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
								</el-select>
							</el-form-item>
						</el-col>
					</el-row>
					<el-row>
						<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
							<el-button @click="reset">重置</el-button>
							<el-button type="primary" @click="search">查询</el-button>
						</div>
					</el-row>
			</el-form>	  
		</el-card>
		<el-card style='margin-bottom: 10px;'>
			<div style="background-color: white; padding-bottom: 10px;">
					  <el-table :max-height='550' :data="step_list.results" class='table'  :header-row-style="headerRowStyle">
					  		<el-table-column label="步骤名称" prop="desc" min-width="300" align="center">
					  			<template #default='scope'>
					  				<el-tooltip effect="dark" :content="scope.row.desc" placement="top-start">
					  					<span v-if='scope.row.desc.length <= 25'>{{ scope.row.desc }}</span>
					  					<span else >{{ scope.row.desc.slice(0, 25) }}...</span>
					  				</el-tooltip>
					  			</template>
					  		</el-table-column>
					  		<el-table-column label="步骤类型" width="180" align="center">
					  		      <template #default="scope">
					  		          <el-tag v-if='scope.row.type ===5' effect="dark" round>Request-{{ scope.row.id }}</el-tag>
					  				  <el-tag v-if='scope.row.type ===2' effect="dark"  round>Selenium-{{ scope.row.id }}</el-tag>
					  				  <el-tag v-if='scope.row.type ===1' effect="dark"  round>UserCustomizeFunction-{{ scope.row.id }}</el-tag>
					  				  <el-tag v-if='scope.row.type ===4' effect="dark"  round>UserCustomizeScript-{{ scope.row.id }}</el-tag>
					  				  <el-tag v-if='scope.row.type ===3' effect="dark" round>ComStep-{{ scope.row.id }}</el-tag>
					  				  <el-tag v-if='scope.row.type ===7' effect="dark" round>Appium-{{ scope.row.id }}</el-tag>
					  				  <el-tag v-if='scope.row.type ===8' effect="dark" round>SQL-{{ scope.row.id }}</el-tag>
					  				  <el-tag v-if='scope.row.type ===9' effect="dark" round>Control-{{ scope.row.id }}</el-tag>
					  		      </template>
					  		</el-table-column>
					  		<el-table-column label="步骤关键字" prop="keyword" width="150" align="center">
								<template #default="scope">
								    <el-tag v-if='scope.row.type ===9 && scope.row.keyword === "1"' effect="dark" round>IF条件控制器</el-tag>
									<el-tag v-if='scope.row.type ===9 && scope.row.keyword === "2"' effect="dark" round>FOR循环控制器</el-tag>
									<el-tag v-if='scope.row.type ===9 && scope.row.keyword === "3"' effect="dark" round>WHILE条件控制器</el-tag>
									<el-tag v-if='scope.row.type ===9 && scope.row.keyword === "4"' effect="dark" round>事务控制器</el-tag>
									<el-link type="primary" v-if='scope.row.type ===5 ' effect="dark" round @click='jumpApi(scope.row.keyword)'>关联接口-{{ scope.row.keyword }}</el-link>
								</template>
							</el-table-column>
					  		<el-table-column label="关联用例个数" prop="case_num" width="110" align="center">
					  			<template #default="scope">
					  				 <el-tooltip  placement="bottom" effect='light'>
					  					 <template #content>
					  						 <el-row v-for='(case_obj, index) in scope.row.case_info'>
					  							<el-link type="primary" @click='jumpCase(case_obj.id)'>{{ index + 1 }}. &nbsp;  {{ case_obj.name }}</el-link>
					  						 </el-row>
					  					 </template>
					  				    <span style="color: #409eff;">{{ scope.row.case_num }}</span>
					  				  </el-tooltip>
					  			</template>
					  		</el-table-column>
					  		<el-table-column label="创建人" prop="create_by_name"  min-width="100" align="center"/>
					  		<el-table-column label="更新人" prop="update_by_name"  min-width="100" align="center"/>
					  		<el-table-column label="创建时间" prop="create_time" sortable width="200" align="center"/>
					  		<el-table-column label="更新时间" prop="update_time" sortable width="220" align="center"/>
					  		<el-table-column align="center" width="120" v-if="isCanChoose === true" label="操作" fixed="right">
					  			<template #default="scope">
					  			  <el-tooltip content="选择" append-to=".table">
					  			  	<el-button v-if="isCanChoose === true && is_com === false" :icon="Pointer" size="small" @click="chooseStepData(scope.row)" style="width: 36px; height: 24px;"></el-button>
					  			  </el-tooltip>
					  			  <el-tooltip content="选择" append-to=".table">
					  			  	<el-button v-if="isCanChoose === true && is_com === true" :icon="Pointer" size="small" @click="chooseComStepData(scope.row)" style="width: 36px; height: 24px;"></el-button>
					  			  </el-tooltip>
					  			</template>
					  		</el-table-column>
					  </el-table>
					  <div style="margin: 10px; float: right; padding-top: 10px;">
					  	<el-pagination
						 :teleported='false'
					  	  v-model:current-page="page_size_params.page"
					  	  v-model:page-size="page_size_params.size"
					  	  :page-sizes="[10, 20, 30, 50]"
					  	  :small="small"
					  	  :disabled="disabled"
					  	  :background="background"
					  	  :hide-on-single-page="false"
					  	  layout="total, sizes, prev, pager, next, jumper"
					  	  :total="step_list.count"
					  	  @size-change="handleSizeChange"
					  	  @current-change="handleCurrentChange"
					  	/>
					  </div>
			 </div>	  
		</el-card>
	  
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Pointer, Plus, EditPen} from '@element-plus/icons-vue'

export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo']),
		chooseStepVisible: {
			get(){
				return this.chooseStepVisible
			},
			set(value){
				this.$emit('update:chooseStepVisible', value)
			}
		},
		chooseComStepVisible: {
			get(){
				return this.chooseComStepVisible
			},
			set(value){
				this.$emit('update:chooseComStepVisible', value)
			}
		},
	},
	emits: ['update:chooseStepVisible', 'setStepData', 'update:chooseComStepVisible', 'setComStepData'],
	props: {
		'isCanChoose': {
			type: Boolean,
			default: false,
		},
		'is_com': {
			type: Boolean,
			default: false,
		}
	},
	data() {
		return {
			permission: {},
			stepSearch:{
				desc: '',
				type: '',
				created_by: '',
				update_by: '',
			},
			user_list: [],
			StepType:{
				Request: 5,                  
				Selenium: 2,                  
				UserCustomizeScript: 4,
				Appium: 7,
				SQL: 8
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			step_list: [],
			role_names: [],
		}
	},
	setup() {
		return {
			Pointer,
			Delete,
			Plus,
			View,
			EditPen,
		}
	},
	methods:{
		...mapActions(['getRolePermission']),
		jumpCase(case_id){
			this.$router.push({path: '/test/caseEdit', query: {id: case_id}})
		},
		jumpApi(api_id){
			this.$router.push({path: '/interface/api', query: {apiId: api_id, autoView: 'true', }})
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleCurrentChange(){
			this.getSteps()
		},
		handleSizeChange(){
			this.getSteps()
		},
		search(){
			this.getSteps()
		},
		reset(){
			for(let key in this.stepSearch){
				this.stepSearch[key] = ''
			}
		},
		editStep(row_data){
			this.$router.push({path: '/test/stepEdit', query: {id: row_data.id}})
		},
		chooseStepData(data){
			this.$emit('update:chooseStepVisible', false)
			this.$emit('setStepData', data)
		},
		chooseComStepData(data){
			this.$emit('update:chooseComStepVisible', false)
			this.$emit('setComStepData', data)
		},
		async getSteps(){
			this.stepSearch.project = this.projectInfo.id
			const data = Object.assign(this.stepSearch, this.page_size_params)
			const response = await this.$api.getSteps(data)
			if (response.status === 200){
				this.step_list = {...response.data}
			}
		},
	},
	created() {
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getSteps()
	}
}
</script>

<style scoped>
	.step{
		width: 100%;
		display: flex;
		flex-direction: column;
		/* overflow: hidden; */
	}
	.step .searchForm{
		background-color: white;
		padding: 15px 15px 0 15px;
	}
	.step .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.step .table{
		 background-color: white;
		flex: 1;
		margin-top: 50px;
		margin-right: 20px;
		margin-left: 20px;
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
	::v-deep .el-card__body{
			padding: 0px;
	}
</style>
