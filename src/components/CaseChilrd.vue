<template>
	<el-dialog v-model="editModuleVisible" :title="moduleTitle" width='600'>
	  <el-form :model="moduleSave" label-position='top' label-width="70px"  :rules="moduleRules" ref='moduleRef'>
		<el-form-item label="模块名称" prop='name'>
			<el-input v-model="moduleSave.name" autocomplete="off" placeholder="请输入模块名称"/>
		</el-form-item>
	  </el-form>
	  <template #footer>
		<span class="dialog-footer" v-if='!moduleView'>
		  <el-button @click="editModuleVisible = false">取消</el-button>
		  <el-button type="primary" @click="save">保存</el-button>
		</span>
	  </template>
	</el-dialog>
	<el-dialog v-model="editCaseVisible" :title="title" width="600" :close-on-click-modal='false'>
		<el-form :model="caseForm" label-position='top' :disabled='caseView' :rules="caseRules" ref='caseRef'>
			<el-form-item label="用例名称" prop="name">
				<el-input v-model="caseForm.name" autocomplete="off" placeholder="请输入用例名称" style="width: 960px;"/>
			</el-form-item>
			<el-form-item label="所属模块" prop='module'>
				<el-cascader placeholder='请选择或输入模块名称' collapse-tags v-model="caseForm.module" :options="plant_module_list" :props="moduleEditProps" clearable  style="width: 100%;" filterable/>
			</el-form-item>
			<el-form-item label="用例类型" prop='type'>
				<el-select v-model="caseForm.type" placeholder="请选择用例类型" clearable multiple @change='selectTypeChange' @visible-change='visible_change'>
					<el-option :disabled='ApiSelectVisible' v-for="case_type in caseType.slice(0, 1)" :label='case_type' :value="case_type" />
					<el-option :disabled='UiSelectVisible' v-for="case_type in caseType.slice(1)" :label='case_type' :value="case_type" />
				</el-select>
			</el-form-item>
			<!-- <el-form-item label="是否设为数据工厂数据">
				<el-switch v-model="caseForm.is_data_factory" />
				<el-tooltip placement="right" effect="light">
					<template #content>
						建议需要用来测试数据构造的用例可开启开关
					</template>
					<el-icon color='green'><InfoFilled /></el-icon>
				</el-tooltip>
				<span>开启后会在造数列表显示</span>
			</el-form-item> -->
			<el-form-item label="用例标签:" prop="tag">
				<el-select v-model="caseForm.tag" placeholder="请选择用例标签" clearable multiple>
					<el-option v-for="tag in tag_list" :label='tag.name' :value="tag.id" />
				</el-select>
			</el-form-item>
		</el-form>
		<template #footer>
			<span class="dialog-footer" v-if='!caseView'>
				<el-button @click="editCaseVisible = false">取消</el-button>
				<el-button type="primary" v-if='title === "新增用例"' @click="createCase">确认</el-button>
				<el-button type="primary" v-if='title === "编辑用例"' @click="updateCase">确认</el-button>
			</span>
		</template>
	</el-dialog>

	<div class="case" v-if='case_model==="tree"' >
		<el-container>
		  <el-card style='margin-bottom: 10px;'>
		  	<el-aside style="height: 740px; background-color: white; margin-top: 10px; margin-left: 10px;" :style="{ width: `${asideWidth}px` }">
				<el-input v-model="filterText"  placeholder="请输入模块名称" style='width: 290px;'/>
				<el-divider style='margin-top: 10px; margin-bottom: 10px;'/>
				<el-tree 
				ref="treeRef"
				highlight-current
				node-key='id'
				:expand-on-click-node='false'
				@current-change='moduleSelect'
				:current-node-key='selectNode'
				:filter-node-method="filterNode"
				:data='plant_module_list' 
				:props="{label: 'name'}" 
				style="height: 580px; overflow-y: auto">
					<template #default="{ node, data }">
						<div class="custom-tree-node">
						  <el-tooltip :content="node.label" v-if='node.label.length > 14'><span class="node-label">{{ node.label.slice(0, 14) }}...</span></el-tooltip>
						  <span v-else class="node-label">{{ node.label }}</span>
						  <div class="node-actions">
							  <el-dropdown  @command="controlCommand">
								  <el-icon><Setting /></el-icon>
								  <template #dropdown >
									  <el-dropdown-menu >
										  <el-dropdown-item v-if='permission.has_add_permission' :command="{ action: 'add', node: node }">新增模块</el-dropdown-item>
										  <el-dropdown-item v-if='permission.has_edit_permission && node.data.id > 0' divided :command="{ action: 'edit', node: node }">编辑模块</el-dropdown-item>
										  <el-dropdown-item type="danger" v-if='permission.has_delete_permission && node.data.id > 0 ' divided :command="{ action: 'delete', node: node }">删除模块</el-dropdown-item>
									  </el-dropdown-menu>
								  </template>
							  </el-dropdown>
						  </div>
						</div>
					</template>
				</el-tree>
				<div>
					<el-divider />
					<el-button @click="expandAllNodes" style='width: 120px; margin-left: 17px;'>全部展开</el-button>
					<el-button  @click="collapseAllNodes" style='width: 120px;'>全部折叠</el-button>
				</div>
		  	</el-aside>
		  </el-card>

		  <el-main style="padding-top: 0px; padding-left: 10px; padding-right: 0px;">
			  <div class="case_tree case">
				<el-card style='margin-bottom: 10px;'>
					<el-form  :model="caseSearch" label-width="100px"  class='searchForm'>
						<el-row :gutter='20'>
							<el-col :span='6'>
								<el-form-item label="用例名称">
									<el-input v-model="caseSearch.name" placeholder="请输入用例名称" clearable/>
								</el-form-item>
							</el-col>
							<!-- <el-col :span='6'>
								<el-form-item label="用例类型">
									<el-select v-model="caseSearch.type" placeholder="请选择用例类型" clearable>
										<el-option v-for="case_type in caseType" :label='case_type' :value="case_type" />
									</el-select>
								</el-form-item>
							</el-col> -->
							<el-col :span='6'>
								<el-form-item label="用例标签">
									<el-select v-model="caseSearch.tag" placeholder="请选择用例标签" clearable>
										<el-option v-for="tag in tag_list" :label='tag.name' :value="tag.id" />
									</el-select>
								</el-form-item>
							</el-col>
							<el-col :span='6'>
								<el-form-item label="最近测试结果">
									<el-select v-model="caseSearch.recent_test_result" placeholder="请选择最近测试结果" clearable>
										<el-option v-for="result in result_list" :label='result.label' :value="result.value" />
									</el-select>
								</el-form-item>
							</el-col>
							<el-col :span='6'>
								<el-form-item label="创建人">
									<el-select v-model="caseSearch.create_by" placeholder="请选择创建人" clearable>
										<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
									</el-select>
								</el-form-item>
							</el-col>
							<el-col :span='6'>
								<el-form-item label="更新人">
									<el-select v-model="caseSearch.update_by" placeholder="请选择更新人" clearable>
										<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
									</el-select>
								</el-form-item>
							</el-col>
							<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
								<el-button @click="reset">重置</el-button>
								<el-button type="primary" @click="search">查询</el-button>
							</div>
						</el-row>
						
					</el-form>
				</el-card>

				<el-card style='margin-bottom: 10px;'>
					<div style="background-color: white; padding-bottom: 10px;">
					 <div style="padding-top: 10px; padding-right: 25px; padding-bottom: 10px; background-color: white; display: flex; justify-content: flex-end" class='btn_right'>
						<el-tooltip content="切换模式">
							<el-button  @click="changeMode" :icon="Switch"></el-button>
						</el-tooltip>
						<el-button v-if='permission.has_add_permission' @click="addCase" type="primary" >新增</el-button>
					 </div>
					 <el-table :max-height='550'  :data="case_list.results" class='table' @row-dblclick='editStep' :show-overflow-tooltip='true'  :header-row-style="headerRowStyle">
					 <!-- <el-table-column label="ID" width="70" prop="id" align="center"/> -->
					 <el-table-column label="用例名称" prop="name" min-width="100" align="center">
						<template #default='scope'>
							<el-link type="primary" @click='editStepTwo(scope.row)'>{{ scope.row.name }}</el-link>
						</template>
					 </el-table-column>
					 <el-table-column label="最近测试结果" prop="recent_test_result_name" width="150" align="center" >
						<template #default="scope">
							  <el-tag v-if='scope.row.recent_test_result_name ==="成功"' effect="dark" type="success" >{{ scope.row.recent_test_result_name }}</el-tag>
							  <el-tag v-if='scope.row.recent_test_result_name ==="失败"' effect="dark" type="danger" >{{ scope.row.recent_test_result_name }}</el-tag>
							  <el-tag v-if='scope.row.recent_test_result_name ==="错误"' effect="dark" type="danger" >{{ scope.row.recent_test_result_name }}</el-tag>
							  <el-tag v-if='scope.row.recent_test_result_name ==="未执行"' effect="dark"  type="warning">{{ scope.row.recent_test_result_name }}</el-tag>
						</template>
					 </el-table-column>
					 <el-table-column label="用例类型" prop="type" width="100" align="center" />
					 <el-table-column label="用例标签" prop="tag_name" width="100" :formatter="formatter_tag" align="center"/>
					 <el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
					 <el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
					 <el-table-column label="创建时间" prop="create_time" sortable width="170" align="center"/>
					 <el-table-column label="更新时间" prop="update_time" sortable width="170" align="center"/>
					 <el-table-column align="center" :width='calcMinWidth' label="操作">
						<template #default="scope">
						  <el-tooltip content="查看用例" >
							 <el-button type='success' v-if="permission.has_read_permission" :icon="View" @click="viewCase(scope.row)" style="width: 36px; height: 24px;"></el-button>
						  </el-tooltip>
						  <el-tooltip content="编辑用例">
							 <el-button type='warning' v-if="permission.has_edit_permission" :icon="EditPen" @click="editCase(scope.row)" style="width: 36px; height: 24px;"></el-button>
						  </el-tooltip>
						  <el-tooltip content="复制用例">
							 <el-button type='primary' v-if="permission.has_add_permission" size='small' @click="copy(scope.row)" :icon="CopyDocument" style="width: 36px; height: 24px;"></el-button>
						  </el-tooltip>
						  <el-tooltip content="删除用例">
							  <el-button type="danger" v-if="permission.has_delete_permission" @click="deleteCase(scope.row.id)" size="small" :icon="Delete" style="width: 36px; height: 24px;"></el-button>
						  </el-tooltip>
						</template>
					 </el-table-column>
					 </el-table>
					 <div style="margin: 10px; float: right; padding-top: 10px;">
					 <el-pagination
					   v-model:current-page="page_size_params.page"
					   v-model:page-size="page_size_params.size"
					   :page-sizes="[10, 20, 30, 50]"
					   :hide-on-single-page="false"
					   layout="total, sizes, prev, pager, next, jumper"
					   :total="case_list.count"
					   @size-change="handleSizeChange"
					   @current-change="handleCurrentChange"
					 />
					 </div>
					</div>
				</el-card>
			  </div>
		  </el-main>
		</el-container>
	</div>
	<div class="case" v-if='case_model==="list"'>
	  <el-card style='margin-bottom: 10px;'>
	  	<el-form  :model="caseSearch" label-width="100px"  class='searchForm'>
		  <el-row :gutter='20'>
			<el-col :span='6'>
				<el-form-item label="用例名称">
					<el-input v-model="caseSearch.name" placeholder="请输入用例名称" clearable/>
				</el-form-item>
			</el-col>
			<!-- <el-col :span='6'>
				<el-form-item label="用例类型">
					<el-select v-model="caseSearch.type" placeholder="请选择用例类型" clearable>
						<el-option v-for="case_type in caseType" :label='case_type' :value="case_type" />
					</el-select>
				</el-form-item>
			</el-col> -->
			<el-col :span='6'>
				<el-form-item label="所属模块" >
					<el-cascader collapse-tags :show-all-levels="false" v-model='caseSearch.module_list' :options="plant_module_list" :props="props" clearable style="width: 100%;" />
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label="用例标签">
					<el-select v-model="caseSearch.tag" placeholder="请选择用例标签" clearable>
						<el-option v-for="tag in tag_list" :label='tag.name' :value="tag.id" />
					</el-select>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label="最近测试结果">
					<el-select v-model="caseSearch.recent_test_result" placeholder="请选择最近测试结果" clearable>
						<el-option v-for="result in result_list" :label='result.label' :value="result.value" />
					</el-select>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label="创建人">
					<el-select v-model="caseSearch.create_by" placeholder="请选择创建人" clearable>
						<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
					</el-select>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label="更新人">
					<el-select v-model="caseSearch.update_by" placeholder="请选择更新人" clearable>
						<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
					</el-select>
				</el-form-item>
			</el-col>
			<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
				<el-button @click="reset">重置</el-button>
				<el-button type="primary" @click="search">查询</el-button>
			</div>
		  </el-row>
	  	</el-form>
	  </el-card>
	  <el-card style='margin-bottom: 10px;'>
	  	<div style="background-color: white; padding-bottom: 10px;">
		   <div style="padding-top: 10px; padding-right: 25px; padding-bottom: 10px; background-color: white; display: flex; justify-content: flex-end" class='btn_right'>
				<el-tooltip content="切换模式">
					<el-button  @click="changeMode" :icon="Switch"></el-button>
				</el-tooltip>
				<el-button v-if='permission.has_add_permission' @click="addCase" type="primary" >新增</el-button>
		   </div>
		   <el-table :max-height='550' :data="case_list.results" class='table' @row-dblclick='editStep' :show-overflow-tooltip='true'  :header-row-style="headerRowStyle">
				<!-- <el-table-column label="ID" width="70" prop="id" align="center"/> -->
				<el-table-column label="用例名称" prop="name" min-width="100" align="center">
					<template #default='scope'>
						<el-link type="primary" @click='editStepTwo(scope.row)'>{{ scope.row.name }}</el-link>
					</template>
				</el-table-column>
				<el-table-column label="最近测试结果" prop="recent_test_result_name" width="150" align="center" >
					<template #default="scope">
						  <el-tag v-if='scope.row.recent_test_result_name ==="成功"' effect="dark" type="success" >{{ scope.row.recent_test_result_name }}</el-tag>
						  <el-tag v-if='scope.row.recent_test_result_name ==="失败"' effect="dark" type="danger" >{{ scope.row.recent_test_result_name }}</el-tag>
						  <el-tag v-if='scope.row.recent_test_result_name ==="错误"' effect="dark" type="danger" >{{ scope.row.recent_test_result_name }}</el-tag>
						  <el-tag v-if='scope.row.recent_test_result_name ==="未执行"' effect="dark"  type="warning">{{ scope.row.recent_test_result_name }}</el-tag>
					</template>
				</el-table-column>
				<el-table-column label="用例类型" prop="type" width="150" align="center" />
				<el-table-column label="用例标签" prop="tag_name" width="100" :formatter="formatter_tag" align="center"/>
				<el-table-column label="所属平台" prop="plant_name" min-width="100" align="center"/>
				<el-table-column label="所属模块" prop="module_name" min-width="100" align="center"/>
				<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
				<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
				<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
				<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
				<el-table-column align="center" :width='calcMinWidth' label="操作">
					<template #default="scope">
					  <el-tooltip content="查看用例" >
						 <el-button type='success' v-if="permission.has_read_permission" :icon="View" @click="viewCase(scope.row)" style="width: 36px; height: 24px;"></el-button>
					  </el-tooltip>
					  <el-tooltip content="编辑用例" >
						 <el-button type='warning' v-if="permission.has_edit_permission" :icon="EditPen" @click="editCase(scope.row)" style="width: 36px; height: 24px;"></el-button>
					  </el-tooltip>
					  <el-tooltip content="复制用例">
						 <el-button type='primary' v-if="permission.has_add_permission" size='small' @click="copy(scope.row)" :icon="CopyDocument" style="width: 36px; height: 24px;"></el-button>
					  </el-tooltip>
					  <el-tooltip content="删除用例">
						  <el-button type="danger" v-if="permission.has_delete_permission" @click="deleteCase(scope.row.id)" size="small" :icon="Delete" style="width: 36px; height: 24px;"></el-button>
					  </el-tooltip>
					</template>
				</el-table-column>
		   </el-table>
		   <div style="margin: 10px; float: right; padding-top: 10px;">
				<el-pagination
				  v-model:current-page="page_size_params.page"
				  v-model:page-size="page_size_params.size"
				  :page-sizes="[10, 20, 30, 50]"
				  :hide-on-single-page="false"
				  layout="total, sizes, prev, pager, next, jumper"
				  :total="case_list.count"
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
import { View, Delete, Edit, Plus, EditPen, CopyDocument, Switch, Setting} from '@element-plus/icons-vue'

export default{
	watch: {
	  filterText(val) {
	    if (this.$refs.treeRef) {
	      this.$refs.treeRef.filter(val)
	    }
	  }
	},
	props: {
		'case_type': {
			type: String,
			default: 'api'
		},
	},
	computed:{
		...mapState(['pathPermission', 'projectInfo']),
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_add_permission) visibleButtons += 1;  // header中的新增按钮
		  if (this.permission.has_read_permission) visibleButtons += 1;
		  if (this.permission.has_edit_permission) visibleButtons += 1;
		  if (this.permission.has_delete_permission) visibleButtons += 1;
		  
		  return Math.max(10, visibleButtons * 65);
		}
	},
	data() {
		return {
			module_node: {},
			moduleRules: {
				name: [{
					required: true,
					message: '模块名称不能为空',
					trigger: 'blur',
				}],
			},
			moduleSave:{
				project: '',
				name: '',
				plant: '',
				parent: 0,
			},
			editModuleVisible: false,
			selectNode: 0,
			filterText: '',
			caseView: false,
			caseType:['API', 'WEB_UI', 'APP_UI'],
			result_list: [
				{label: '成功', value: 1},
				{label: '失败', value: 2},
				{label: '错误', value: 3},
				{label: '未执行', value: 4},
			],
			asideWidth: 300,
			tag_list: '',
			caseForm:{
				project: '',
				id: '',
				module: '',
				name: '',
				type: '',
				tag: '',
				params: [],//用例局部变量
				is_data_factory: false,
				is_performance: false,
			},
			caseRules: {
				name: [{
					required: true,
					message: '用例名称不能为空',
					trigger: 'blur',
				}],
				module: [{
					required: true,
					message: '请选择所属模块',
					trigger: 'change',
				}],
				type: [{
					required: true,
					message: '请选择用例类型',
					trigger: 'change',
				}],
				tag: [{
					required: true,
					message: '请选择用例标签',
					trigger: 'change',
				}],
			},
			caseFormTmp:{
				project: '',
				id: '',
				module: '',
				name: '',
				type: '',
				tag: '',
				params: [],//用例局部变量
				is_data_factory: false,
				is_performance: false,
			},
			editCaseVisible: false,
			props: {
				multiple: true,
				emitPath: true,
				value: 'id',
				label: 'name',
			},
			moduleEditProps:{
				emitPath: false,
				value: 'id',
				label: 'name',
				checkStrictly: true,
			},
			case_model: 'tree',
			permission: {},
			caseSearch:{
				name: '',
				service: '',
				method: '',
				url: '',
				project: '',
				type: '',
				tag: '',
				module_list: [],
				is_data_factory: false,
				is_performance: false,
				result: '',
				create_by: '',
				update_by: '',
			},
			moduleTree: [],
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增用例',
			moduleTitle: '',
			case_list: [],
			user_list: [],
			service_list: [],
			ViewVisible: false,
			ApiSelectVisible: false,
			UiSelectVisible: false,
			plant_module_list: [],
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
			CopyDocument,
			Switch,
			Setting
		}
	},
	methods:{
		...mapActions(['getRolePermission']),
		handleCurrentChange(){
			this.getCases()
		},
		controlCommand(command){
			this.module_node = command
			console.log(this.module_node)
		   if(command.action === 'add'){
			   this.editModuleVisible = true
			   this.moduleTitle = '新增模块'
		   }else if(command.action === 'edit'){
			   this.moduleSave = {...this.module_node.node.data}
			   this.editModuleVisible = true
			   this.moduleTitle = '编辑模块'
		   }else if(command.action === 'delete'){
			   this.deleteModule(this.module_node.node.data.id)
		   }
		},
		save(){
			if (this.module_node.action === 'add'){
				this.createModule()
			}else if(this.module_node.action === 'edit'){
				this.updateModule()
			}
		},
		async createModule(){
			this.$refs['moduleRef'].validate(async (valid, fields)=>{
				if (valid){
					//=-1代表是产品非模块
					if (this.module_node.node.data.id < 0){
						this.moduleSave.plant = -this.module_node.node.data.id
						this.moduleSave.parent = null
					}else{
						this.moduleSave.plant = this.module_node.node.data.plant_id
						this.moduleSave.parent = this.module_node.node.data.id
					}
					this.moduleSave.project = this.projectInfo.id
					const response = await this.$api.createModule(this.moduleSave)
					if(response.status === 201){
						this.editModuleVisible = false
						this.getPlantModule()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updateModule(){
			this.$refs['moduleRef'].validate(async (valid, fields)=>{
				if (valid){
					this.moduleSave.project = this.module_node.node.data.project_id
					this.moduleSave.plant = this.module_node.node.data.plant_id
					const response = await this.$api.updateModule(this.moduleSave.id, this.moduleSave)
					if(response.status === 200){
						this.editModuleVisible = false
						this.getPlantModule()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async deleteModule(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteModule(id)
				  if (response.status === 204){
					  this.getPlantModule()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		expandAllNodes() {
		    const allNodes = this.$refs.treeRef.store._getAllNodes();
		        allNodes.forEach(node => {
		        node.expanded = true;
		    });
		},
		collapseAllNodes() {
		    const allNodes = this.$refs.treeRef.store._getAllNodes();
		            allNodes.forEach(node => {
		              node.expanded = false;
		            });
		},
		filterNode(value, data) {
		  if (!value) return true
		  return data?.name?.includes(value) || false
		},
		changeMode(){
			if (this.case_model === 'tree'){
				this.case_model = 'list'
			}else{
				this.case_model = 'tree'
				const node =  JSON.parse(localStorage.getItem('case_node'))
				this.$nextTick(() => {
				    this.$refs.treeRef.setCurrentKey(node.id);
				  });
				
				this.caseSearch.module_list = this.getAllIds(node)
			}
			localStorage.setItem('case_model', this.case_model)
			this.getCases()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266', 
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		async getPlantModuleCase(){
			const response = await this.$api.getAllPlantModuleCase({project: this.projectInfo.id})
			if (response.status === 200){
				this.moduleTree = response.data.results
				if (this.case_model === 'tree'){
					this.setTree()
				}else{
					this.getCases()
				}
			}
		},
		moduleSelect(node, data, $event){
			localStorage.setItem('case_node', JSON.stringify(node))
			this.caseSearch.module_list = this.getAllIds(node)
			this.getCases(false)
		},
		getAllIds(node) {
		  // 如果节点为空，返回空数组
		  if (!node) return [];
		  
		  // 初始化结果数组（包含当前节点ID）
		  const ids = [node.id];
		  
		  // 递归处理子节点
		  if (node.children && Array.isArray(node.children)) {
		    node.children.forEach(child => {
		      // 递归获取子节点的ID并合并到结果数组
		      ids.push(...this.getAllIds(child));
		    });
		  }
		  
		  return ids;
		},
		handleSizeChange(){
			this.getCases()
		},
		search(){
			this.getCases()
		},
		selectTypeChange(value){
			if(value.includes('API')){
				this.UiSelectVisible = true
				this.ApiSelectVisible = false
			}else if(value.includes('WEB_UI') || value.includes('APP_UI')){
				this.ApiSelectVisible = true
				this.UiSelectVisible = false
			}else{
				this.ApiSelectVisible = false
				this.UiSelectVisible = false
			}
		},
		visible_change(){
			if (this.caseForm.type.includes('API')){
				this.UiSelectVisible = true
				this.ApiSelectVisible = false
			}else if(this.caseForm.type.includes('WEB_UI') || this.caseForm.type.includes('APP_UI')){
				this.UiSelectVisible = false
				this.ApiSelectVisible = true
			}else{
				this.ApiSelectVisible = false
				this.UiSelectVisible = false
			}
		},
		async copyCase(id){
			const response = await this.$api.copyCase({case_id: id})
			if (response.status === 200){
				this.getCases()
				ElMessage({message: "复制成功", type: 'success'})
			}
		},
		copy(row_data){
			this.caseForm = {...row_data}
			this.caseForm.name = this.caseForm.name + '副本'
			this.createCase()
		},
		formatter_tag(row, column, cellValue, index){
			if (row.tag_name.length !=0){
				var tags = []
				for (var i = 0; i < row.tag_name.length; i++) {  
				  tags[i] = row.tag_name[i].name
				}
				return tags.join('/')
			}else{
				return '-'
			}
			
		},
		formatter_type(row, column, cellValue, index){
			if (row.type.length !=0){
				var types = []
				for (var i = 0; i < row.type.length; i++) {  
				  types[i] = row.type[i].name
				}
				return tags.join('/')
			}else{
				return '-'
			}
			
		},
		reset(){
			for(let key in this.caseSearch){
				if(key === 'module_list'){
					this.caseSearch[key] = []
				}else if(key === 'type'){
					continue
				}else{
					this.caseSearch[key] = ''
				}
			}
		},
		editCase(row_data){
			this.editCaseVisible = true
			this.caseView = false
			this.title = '编辑用例'
			this.caseForm = {...row_data}
			this.set_case_params()
			this.$refs.caseRef.resetFields();
		},
		set_case_params(){
			if (this.case_type === 'API'){
				this.caseForm.type = ['API']
				this.caseForm.is_data_factory = false
				this.caseForm.is_performance = false
			}else if(this.case_type === 'WEB_UI'){
				this.caseForm.type = ['WEB_UI']
				this.caseForm.is_data_factory = false
				this.caseForm.is_performance = false
			}else if(this.case_type === 'APP_UI'){
				this.caseForm.type = ['APP_UI']
				this.caseForm.is_data_factory = false
				this.caseForm.is_performance = false
			}else if(this.case_type === 'MOCK_DATA'){
				this.caseForm.type = ['API']
				this.caseForm.is_data_factory = true
				this.caseForm.is_performance = false
			}else if(this.case_type === 'PERFORMANCE'){
				this.caseForm.type = ['API']
				this.caseForm.is_data_factory = false
				this.caseForm.is_performance = true
			}
		},
		viewCase(row_data){
			this.editCaseVisible = true
			this.title = '查看用例'
			this.caseView = true
			this.caseForm = {...row_data}
		},
		addCase(){
			this.title = '新增用例'
			this.caseView = false
			this.caseForm = {...this.caseFormTmp}
			this.set_case_params()
			this.editCaseVisible = true
			const node = this.$refs.treeRef.getCurrentNode()
			if ( node.id > 0){
				this.caseForm.module = node.id
			}
			this.$refs.caseRef.resetFields();
		},
		async createCase(){
			if(this.caseForm.module < 0){
				ElMessage({message: "所属模块不能选择根节点", type: 'error'})
				return 
			}
			this.$refs['caseRef'].validate(async (valid, fields)=>{
				if(valid){
					this.caseForm.project = this.projectInfo.id
					const response = await this.$api.createCase(this.caseForm)
					if (response.status === 201){
						this.editCaseVisible = false
						this.getCases()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updateCase(){
			if(this.caseForm.module < 0){
				ElMessage({message: "所属模块不能选择根节点", type: 'error'})
				return 
			}
			this.$refs['caseRef'].validate(async (valid, fields)=>{
				if(valid){
					const response = await this.$api.updateCase(this.caseForm.id, this.caseForm)
					if (response.status === 200){
						this.editCaseVisible = false
						this.getCases()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async deleteCase(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteCase(id)
				  if (response.status === 204){
					  this.getCases()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getPlantModule(){
			const response = await this.$api.getAllPlantModule({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_module_list = response.data.results
			}
		},
		async getCases(){
			this.caseSearch.project = this.projectInfo.id
			if (this.case_type === 'API' ){
				this.caseSearch.type = 'API'
				this.caseSearch.is_data_factory = false
				this.caseSearch.is_performance = false
			}else if(this.case_type === 'WEB_UI'){
				this.caseSearch.type = 'WEB_UI'
				this.caseSearch.is_data_factory = false
				this.caseSearch.is_performance = false
			}else if(this.case_type === 'APP_UI'){
				this.caseSearch.type = 'APP_UI'
				this.caseSearch.is_data_factory  = false
				this.caseSearch.is_performance = false
			}else if(this.case_type === 'MOCK_DATA'){
				this.caseSearch.type = ''
				this.caseSearch.is_data_factory = true
				this.caseSearch.is_performance = false
			}else if(this.case_type === 'PERFORMANCE'){
				this.caseSearch.type = ''
				this.caseSearch.is_data_factory = false
				this.caseSearch.is_performance = true
			}
			const data = Object.assign(this.caseSearch, this.page_size_params)
			this.caseSearch.module = this.caseSearch.module_list.join(',')
			const response = await this.$api.getCases(data)
			if (response.status === 200){
				this.case_list = {...response.data}
			}
		},
		async getTags(){
			const response = await this.$api.getTags({project: this.projectInfo.id})
			if (response.status === 200){
				this.tag_list = response.data.results
			}
		},
		editStep(row, column, event){
			localStorage.setItem('case_model', this.case_model)
			this.$router.push({name: 'caseStepEdit', query: {id: row.id}})
		},
		editStepTwo(row){
			localStorage.setItem('case_model', this.case_model)
			this.$router.push({name: 'caseStepEdit', query: {id: row.id}})
		},
	},
	created() {
		this.caseSearch.type = this.case_type
		this.case_model = localStorage.getItem('case_model') || 'tree'
		if (this.case_model === 'tree'){
			const node =  JSON.parse(localStorage.getItem('case_node'))
			this.$nextTick(() => {
			    this.$refs.treeRef.setCurrentKey(node.id);
			  });
			
			this.caseSearch.module_list = this.getAllIds(node)
		}
		this.getCases()
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
			localStorage.setItem('caseListPermission', JSON.stringify(this.permission))
		})
		// this.getPlantModuleCase()
		this.getPlantModule()
		this.getTags()
	}
}
</script>

<style scoped>
	.custom-tree-node {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding-right: 15px;
		width: 100%;
	}
	.node-label {
		flex: 1;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		
	}
	.node-actions {
		flex-shrink: 0;
		margin-top: 6px;
	}
	.dropdown-button {
		cursor: pointer;
		color: #909399;
		transition: color 0.3s;
		padding: 10px;
		border-radius: 4px;
	}
	.case{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.case .searchForm{
		background-color: white;
		padding: 15px 15px 0 15px;
	}
	.case .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.case .table{
		 background-color: white;
			
			flex: 1;
			margin-right: 10px;
			margin-left: 10px;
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
