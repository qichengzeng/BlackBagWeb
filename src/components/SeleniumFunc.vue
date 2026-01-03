<template>
	<el-drawer :size="'calc(100vh - 30px)'" v-model="chooseElementVisible"  width='1300'  :z-index='9998' fullscreen='true'  destroy-on-close :with-header="false" direction='ttb'>
	    <ElementList :isCanChoose='isCanChoose' v-model:chooseElementVisible='chooseElementVisible' @setElementData='setElementData' :obj='func_params[index]'></ElementList>
	</el-drawer>
	<el-dialog v-model="viewSeleniumVisiable" title='查看函数体' style='width: 1250px;'>
		<BodyEdit :bind_case_data='[]' v-model='script' lang='python' height="600px" ></BodyEdit>
	</el-dialog>
	<el-card class='content-card'>
		<el-tag   v-if="tag_name === 'Selenium'" color="#2ECC71"  effect='dark'  size="larger" style='margin-right: 15px;'>{{ tag_name }}</el-tag>
		<el-tag  v-if="tag_name === 'Selenium'" color="#2ECC71"  effect='dark'  size="larger">{{ seleniumFuncData.name }}</el-tag>
		<el-tag   v-if="tag_name === 'Appium'" color="#009688"  effect='dark'  size="larger" style='margin-right: 15px;'>{{ tag_name }}</el-tag>
		<el-tag  v-if="tag_name === 'Appium'" color="#009688"  effect='dark'  size="larger">{{ seleniumFuncData.name }}</el-tag>
		<span style='margin-left: 20px;'>{{ firstDesc }}</span>
		<el-button type='success'  :icon="View"  @click="viewSelenium(seleniumFuncData)" style="margin-top: -5px; width: 110px; float: right;">查看函数体</el-button>
	</el-card>
	<el-card class='content-card'>
		<div class="section-divider" >
		  <span class="section-title" >函数入参</span>
		</div>
		<vxe-table
			ref="tableRef"
			header-align="center"
			height="200"
			empty-text="该函数没有入参"
			:row-config="{height: 45, drag:true, keyField: 'id'}"
			:edit-config="{trigger: 'click', mode: 'cell', showIcon: false, autoClear: false}"
			:scroll-y="{enabled: true, gt: 0, mode: 'wheel', oSize: 30, threshold: 0}"
			:checkbox-config="{checkField: 'is_required'}"
		    show-overflow
			:tree-config="treeConfig"
		     :data="func_params">
		     <vxe-column field="name" title="参数名称" width="400" tree-node align="left" :edit-render="{autofocus: true, placeholder: '参数名称'}">
		       <template #edit="{ row, rowIndex }">
			       <FuncAndParams v-if="row.parentId === undefined" :disabled='true' :bind_case_data='bind_case_data' :value='row.name' :row='row'  :step_index='step_index' :steps='steps' :index='rowIndex' :bind_env_params='bind_env_params' :case_table_data='case_params_data' :func_list='func_list' @update:value="handleUpdateName(row, $event)"></FuncAndParams>
				   <FuncAndParams v-else :bind_case_data='bind_case_data' :value='row.name' :row='row'  :step_index='step_index' :steps='steps' :index='rowIndex' :bind_env_params='bind_env_params' :case_table_data='case_params_data' :func_list='func_list' @update:value="handleUpdateName(row, $event)"></FuncAndParams>
		       </template>
		     </vxe-column>
		     <vxe-column field="type" title="参数类型" width="130" :edit-render="{autofocus: true, placeholder: '参数类型'}">
		       <template #edit="{ row }">
		         <el-select v-if="row.parentId === undefined" v-model="row.type" @change='typeChange(row)' disabled>
		           <el-option v-for="value in type_list" :label="value" :value="value" ></el-option>
		         </el-select>
				 <el-select v-else v-model="row.type" @change='typeChange(row)'>
				   <el-option v-for="value in type_list" :label="value" :value="value" ></el-option>
				 </el-select>
		       </template>
		     </vxe-column>
			  <vxe-column  field='explain' title="参数说明" min-width="400" :edit-render="{autofocus: true, placeholder: '参数说明'}">
				  <template #default="{ row, rowIndex }">
					  <el-tooltip :content="row.explain">
						  <span>{{ row.explain }}</span>
					  </el-tooltip>
				  </template>
				<template #edit="{ row, rowIndex }">
				   <el-input v-if="row.parentId === undefined" style="width: 100%; box-sizing: border-box;" v-model="row.explain" placeholder="参数说明" disabled></el-input>
				   <el-input v-else style="width: 100%; box-sizing: border-box;" v-model="row.explain" placeholder="参数说明" ></el-input>
				</template>
			  </vxe-column>
			  <vxe-column field="value" title="参数值" width="500" :edit-render="{autofocus: true, placeholder: '参数值'}">
			    <template #edit="{ row, rowIndex }">
					<el-input v-if="row.type ==='EleObject'" style="width: 100%; box-sizing: border-box;" v-model="row.value" readonly="true" placeholder="点击按钮可从元素库选择元素对象" @focus="handleFocus(rowIndex)">
						<template #append>
							<el-button v-if='row.value'  @click="choose(rowIndex)" style="width: 140px;" type="primary">点击查看元素对象</el-button>
							<el-button v-else  @click="choose(rowIndex)" style="width: 125px;" type="primary">请选择元素对象</el-button>
						</template>
					</el-input>
			       <FuncAndParams v-else :bind_case_data='bind_case_data' :value='row.value' :row='row'  :step_index='step_index' :steps='steps' :index='rowIndex' :bind_env_params='bind_env_params' :case_table_data='case_params_data' :func_list='func_list' @update:value="handleUpdateValue(row, $event)"></FuncAndParams>
			    </template>
			  </vxe-column>
			  <vxe-column title="操作" width="150" header-align="center">
				  <template #default="{ row, rowIndex }">
					<el-tooltip content="新增">
						<el-button v-if="row.parentId === undefined"   :icon="Plus" size="small" @click="addJsonParams(row)" style='width: 30px;' disabled></el-button>
						<el-button v-else   :icon="Plus" size="small" @click="addJsonParams(row)" style='width: 30px;' ></el-button>
					</el-tooltip>
					<el-tooltip content="新增子字段">
						<el-button v-if="row.type === 'Dict' || row.type === 'List'" :icon="Connection" size="small" @click="addSubJsonParams(row)" style='width: 30px;' ></el-button>
						<el-button v-else :icon="Connection" size="small" @click="addSubJsonParams(row)" style='width: 30px;' disabled></el-button>
					</el-tooltip>
					<el-tooltip content="删除">
						<el-button v-if="row.parentId === undefined" :icon="Delete" @click="delJsonParams(row)" size="small" style='width: 30px;' disabled></el-button>
						<el-button v-else :icon="Delete" @click="delJsonParams(row)" size="small" style='width: 30px;'></el-button>
					</el-tooltip>
				  </template>
			  </vxe-column>
		   </vxe-table>
	</el-card>
</template>

<script>
import { ElMessage, ElMessageBox } from 'element-plus'
import {mapState, mapActions, mapGetters} from 'vuex'
import BodyEdit from './BodyEdit.vue'
import {v4 as uuidv4} from 'uuid'
import ElementList from './ElementList.vue'
import FuncAndParams from './FuncAndParams.vue'
import { View, Delete, Plus, EditPen, CopyDocument, Top, Bottom, Connection, Menu, UploadFilled, Setting, Loading} from '@element-plus/icons-vue'

export default{
	computed:{
		...mapState(['projectInfo']),
		firstDesc() {
		    return (this.seleniumFuncData.desc && this.seleniumFuncData.desc[0]) || ''
		},
	},
	components:{
		BodyEdit,
		ElementList,
		FuncAndParams,
	},
	props: {
		'seleniumFuncData': {
			type: Object,
		},
		'func_params':{
			type: Array,
		},
		'value': {
			type: String,
		},
		'tag_name': {
			type: String
		},
		'isCanChoose': {
			type: Boolean,
			default: false,
		},
		'func_list': {
			type: Array
		},
		'bind_env_params':{
			type: Array
		},
		'bind_case_data':{
			type: Array
		},
		'case_params_data':{
			type: Array,
			default: [],
		},
		'check_method':{
			type: Array,
		},
		'steps':{
			type: Array,
		},
		'step_index':{
			type: Number
		}
	},
	setup() {
		return {
			Delete,
			Plus,
			View,
			EditPen,
			Connection,
			Top,
			Bottom,
			CopyDocument,
			UploadFilled,
			Setting,
			Loading,
			Menu
		}
	},
	data() {
		return {
			index: '',
			script: '',
			treeConfig: {
				transform: true,
				accordion: true,
				rowField: 'id',
				parentField: 'parentId',
				iconOpen: 'vxe-icon-square-minus',
				iconClose: 'vxe-icon-square-plus',
			},
			viewSeleniumVisiable: false,
			isCanChoose: true,
			chooseElementVisible: false,
			localValue: this.value,
			activeNames: '1',
			StepType:{
				PlatformSystemFunction: -1,   
				UserCustomizeFunction: 1,     
				Request: 1,                  
				Selenium: 2,                  
				ComStep:3,                 
				UserCustomizeScript: 4
			},
			editProps:{
			 	emitPath: true,
			 	value: 'id',
			 	label: 'name',
			},
			show_close: false,
			append_to_body: true,
			funcVisible: false,
			// func_list: [],
			func_values: [],
			func_script: "",
			func_desc: "",
			func_package: '',
			func_name: '',
			func_run_result: '',
			type_list: ['Str', 'Int', 'Float', "Dict", "List", 'Bool'],
			json_params:{
				id: 0,
				is_required: true, //是否必填
				name: '' ,//参数名称
				explain: '', //参数说明
				type: 'Str',//参数类型
				value: '',//参数值
				parentId: null,
			},
		}
	},
	methods: {
		hasParentId(row) {
		    return row?.hasOwnProperty?.('parentId')
		},
		handleUpdateValue(row, newValue) {
		      row.value = newValue; // 更新父组件的数据
		},
		handleUpdateName(row, newValue) {
		      row.name = newValue; // 更新父组件的数据
		},
		viewSelenium(row){
			this.viewSeleniumVisiable =true
			this.script = row.script
		},
		handleFocus(index) {
			this.index = index
			this.isCanChoose = true
			this.chooseElementVisible = false
		},
		choose(index) {
			this.index = index
			this.isCanChoose = true
			this.chooseElementVisible = true
		},
		setElementData(data){
			this.chooseElementVisible = false
			this.func_params[this.index]['value'] = data.id
		},
		delJsonParams(row){
			const chirlrenIndexs = this.findAllChildrenIndexes(this.func_params, row.id)
			// chirlrenIndexs.push(parentIndex)
			// chirlrenIndexs.sort((a, b) => a - b);
			for (let index = chirlrenIndexs.length - 1; index >= 0; index--) {
				this.func_params.splice(chirlrenIndexs[index], 1)
			}
			const parentIndex = this.findIndexById(this.func_params, row.id)
			this.func_params.splice(parentIndex, 1)
		},
		addJsonParams(row){
			this.json_params.id = uuidv4()
			this.json_params.parentId = row.parentId
			const index = this.findIndexById(this.func_params, row.id)
			this.func_params.splice(index + 1, 0, {...this.json_params})
		},
		findIndexById(items, id) {
		  return items.findIndex(item => item.id === id);
		},
		findIndexById(items, id) {
		  return items.findIndex(item => item.id === id);
		},
		async addSubJsonParams(row){
			if (row.type !=='List'){
				row.type = 'Dict'
			}
			const $table = this.$refs.tableRef
			this.json_params.id  = uuidv4()
			this.json_params.parentId = row.id
			const index = this.findIndexById(this.func_params, row.id)
			await this.func_params.splice(index + 1, 0, {...this.json_params})
			if ($table) {
				await $table.setTreeExpand(row, true)
			}
			
		},
	},
	created() {
		console.log(this.func_params, 'test111')
	}
}

</script>

<style scoped>
	:deep(.el-textarea__inner){
	  border: none;
	  box-shadow: none;
	}
	.el-tag{
		border: none
	}
	.el-button{
		width: 70px;
	}
	.content-card {
	  flex: 1;
	  background: white;
	  margin-bottom: 20px;
	  border: none;
	  border-radius: 16px;
	  display: flex;
	  flex-direction: column;
	  min-height: 0;
	  overflow: hidden;
	}
	.section-divider {
	  display: flex;
	  align-items: center;
	  justify-content: space-between;
	  margin: 12px 0 12px 0;
	  padding: 0 8px;
	}
	
	.section-title {
	  font-size: 16px;
	  font-weight: 600;
	  color: #334155;
	}
</style>